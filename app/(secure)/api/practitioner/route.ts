import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { format, isValid } from "date-fns";
import { z } from "zod";
import db from "@/shared/lib/database/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import {
  practitionerSchema,
  type PractitionerInput,
} from "@/shared/schemas/practitionerSchema";
import { createDataHash } from "@/shared/utils/hashData";

const DOCTOR_ID_SYSTEM = "https://hospital.com/doctor-id";
const PRACTITIONER_INSERT_LOCK = "practitioner:insert";

const createPractitionerHash = (data: PractitionerInput) => {
  const given = data.name[0]?.given[0] ?? "";
  const family = data.name[0]?.family ?? "";
  const phone =
    data.telecom.find((item) => item.system === "phone")?.value ?? "";
  const email =
    data.telecom.find((item) => item.system === "email")?.value ?? "";

  return createDataHash(
    JSON.stringify({
      name: `${given}${family}`.replace(/\s+/g, "").toLowerCase(),
      phone: phone.replace(/\D/g, ""),
      email: email.trim().toLowerCase(),
      gender: data.gender,
      birthDate: data.birthDate.replaceAll("-", ""),
    }),
  );
};

const querySchema = z
  .string()
  .trim()
  .max(100, "Query is too long")
  .regex(/^[\w\s\-@.+]+$/, "Invalid query");

const formatBirthDate = (value: unknown) => {
  if (value instanceof Date && isValid(value)) {
    return format(value, "yyyy-MM-dd");
  }
  return typeof value === "string" ? value.slice(0, 10) : "";
};

const parseJsonField = <T>(value: unknown, fallback: T): T => {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return (value as T) ?? fallback;
};

const toPractitionerResource = (row: RowDataPacket): practitionerType => ({
  resourceType: "Practitioner",
  id: String(row.id),
  active: Boolean(row.active),
  identifier: parseJsonField(row.identifier, []),
  name: parseJsonField(row.name, []),
  telecom: parseJsonField(row.telecom, []),
  gender: row.gender,
  birthDate: formatBirthDate(row.birth_date),
  address: parseJsonField(row.address, []),
  qualification: parseJsonField(row.qualification, []),
});

export async function GET(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();

  const connection = await db.getConnection();
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = Number(searchParams.get("status"));
    const rawPage = Number(searchParams.get("page") ?? 1);
    const rawLimit = Number(searchParams.get("limit") ?? 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
    const offset = (page - 1) * limit;
    const rawQuery = searchParams.get("q")?.trim();
    let whereClause = "WHERE deleted_at IS NULL";
    let statusClause = "";

    if (status === 1) {
      statusClause = "AND active=1";
    }
    const filterValues: string[] = [];

    if (rawQuery) {
      const validation = querySchema.safeParse(rawQuery);
      if (!validation.success) {
        return NextResponse.json(
          { success: false, message: validation.error.issues[0].message },
          { status: 400 },
        );
      }

      const pattern = `%${validation.data}%`;
      whereClause = `WHERE deleted_at IS NULL AND (
        doctor_id LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(name, '$[0].family')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(name, '$[0].given[0]')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(telecom, '$[0].value')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(telecom, '$[1].value')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(qualification, '$[0].code.text')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(address, '$[0].city')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(address, '$[0].country')) LIKE ?
      )`;
      filterValues.push(
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
        pattern,
      );
    }

    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT id, resource_type, active, identifier, name, telecom, gender, birth_date, address, qualification
       FROM practitioners
       ${whereClause} ${statusClause}
       ORDER BY created_at DESC, id DESC
       LIMIT ? OFFSET ?`,
      [...filterValues, limit, offset],
    );

    const [countRows] = await connection.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM practitioners ${whereClause}`,
      filterValues,
    );

    const total = Number(countRows[0]?.total ?? 0);
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        success: true,
        rows: rows.map(toPractitionerResource),
        total,
        pagination: {
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPreviousPage: page > 1,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch practitioners";
    console.error("GET Practitioners Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function POST(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON in request body" },
      { status: 400 },
    );
  }

  const validation = practitionerSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        message: validation.error.issues[0].message,
        errors: validation.error.issues,
      },
      { status: 400 },
    );
  }

  const data = validation.data;
  const email =
    data.telecom
      .find((item) => item.system === "email")
      ?.value.trim()
      .toLowerCase() ?? null;
  const practitionerHash = createPractitionerHash(data);
  const connection = await db.getConnection();
  let lockAcquired = false;

  try {
    const [lockRows] = await connection.query<RowDataPacket[]>(
      "SELECT GET_LOCK(?, 5) AS acquired",
      [PRACTITIONER_INSERT_LOCK],
    );
    if (lockRows[0]?.acquired !== 1) {
      return NextResponse.json(
        { success: false, message: "Service is busy. Please try again." },
        { status: 503 },
      );
    }
    lockAcquired = true;

    if (email) {
      const [existingEmailRows] = await connection.execute<RowDataPacket[]>(
        "SELECT 1 FROM practitioners WHERE email = ? LIMIT 1",
        [email],
      );
      if (existingEmailRows.length > 0) {
        return NextResponse.json(
          {
            success: false,
            message: "A practitioner with this email already exists",
          },
          { status: 409 },
        );
      }
    }

    const [maxRows] = await connection.query<RowDataPacket[]>(
      `SELECT
        COALESCE(MAX(CASE WHEN id REGEXP '^PR[0-9]+$' THEN CAST(SUBSTRING(id, 3) AS UNSIGNED) END), 0) AS max_pr,
        COALESCE(MAX(CASE WHEN doctor_id REGEXP '^DOC-[0-9]+$' THEN CAST(SUBSTRING(doctor_id, 5) AS UNSIGNED) END), 1000) AS max_doc
       FROM practitioners`,
    );

    const nextPrNumber = Number(maxRows[0]?.max_pr ?? 0) + 1;
    const nextDocNumber = Number(maxRows[0]?.max_doc ?? 1000) + 1;

    const id = data.id ?? `PR${String(nextPrNumber).padStart(3, "0")}`;
    const identifier = data.identifier ?? [
      {
        system: DOCTOR_ID_SYSTEM,
        value: `DOC-${nextDocNumber}`,
      },
    ];

    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO practitioners
        (id, resource_type, active, identifier, name, telecom, email, gender, birth_date, address, qualification, practitioner_hash)
       VALUES (?, 'Practitioner', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id,
        data.active ? 1 : 0,
        JSON.stringify(identifier),
        JSON.stringify(data.name),
        JSON.stringify(data.telecom),
        email,
        data.gender,
        data.birthDate,
        JSON.stringify(data.address),
        JSON.stringify(data.qualification),
        practitionerHash,
      ],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Failed to add practitioner" },
        { status: 500 },
      );
    }

    const createdPractitioner: practitionerType = {
      resourceType: "Practitioner",
      id,
      active: data.active,
      identifier,
      name: data.name,
      telecom: data.telecom,
      gender: data.gender,
      birthDate: data.birthDate,
      address: data.address,
      qualification: data.qualification,
    };

    return NextResponse.json(
      {
        success: true,
        message: "Practitioner added successfully",
        data: createdPractitioner,
      },
      { status: 201 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      const errorMessage =
        "sqlMessage" in error && typeof error.sqlMessage === "string"
          ? error.sqlMessage
          : "";
      const duplicateMessage = errorMessage.includes(
        "unique_practitioner_email",
      )
        ? "A practitioner with this email already exists"
        : errorMessage.includes("unique_doctor_id")
          ? "A practitioner with this Doctor ID already exists"
          : errorMessage.includes("PRIMARY")
            ? "A practitioner with this ID already exists"
            : "This practitioner already exists";

      return NextResponse.json(
        { success: false, message: duplicateMessage },
        { status: 409 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to add practitioner";
    console.error("POST Practitioner Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    if (lockAcquired) {
      try {
        await connection.query("SELECT RELEASE_LOCK(?)", [
          PRACTITIONER_INSERT_LOCK,
        ]);
      } catch (error) {
        console.error("Failed to release practitioner insert lock:", error);
      }
    }
    connection.release();
  }
}
