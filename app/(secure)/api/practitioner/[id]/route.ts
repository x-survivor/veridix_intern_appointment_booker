import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { format, isValid } from "date-fns";
import db from "@/shared/lib/database/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import type { practitionerType } from "@/shared/constants/types/practitionerType";
import {
  practitionerUpdateSchema,
  type PractitionerUpdateInput,
} from "@/shared/schemas/practitionerSchema";
import { createDataHash } from "@/shared/utils/hashData";

const updateColumns: Record<keyof PractitionerUpdateInput, string> = {
  active: "active",
  identifier: "identifier",
  name: "name",
  telecom: "telecom",
  gender: "gender",
  birthDate: "birth_date",
  address: "address",
  qualification: "qualification",
};

const jsonFields = new Set<keyof PractitionerUpdateInput>([
  "identifier",
  "name",
  "telecom",
  "address",
  "qualification",
]);

const formatBirthDate = (value: unknown) => {
  if (value instanceof Date && isValid(value)) {
    return format(value, "yyyy-MM-dd");
  }
  return typeof value === "string" ? value.slice(0, 10) : "";
};

const parseJsonField = <T,>(value: unknown, fallback: T): T => {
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

const createPractitionerHash = (data: practitionerType) => {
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();

  const { id } = await params;
  const connection = await db.getConnection();

  try {
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT id, resource_type, active, identifier, name, telecom, gender, birth_date, address, qualification, created_at
       FROM practitioners
       WHERE id = ?`,
      [id],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Practitioner not found" },
        { status: 404 },
      );
    }

    const practitioner = toPractitionerResource(rows[0]);
    return NextResponse.json(
      {
        success: true,
        message: "",
        data: practitioner,
        rows: [practitioner],
      },
      { status: 200 },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch practitioner";
    console.error("GET Practitioner Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();

  const { id } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Malformed JSON in request body" },
      { status: 400 },
    );
  }

  const validation = practitionerUpdateSchema.safeParse(body);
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

  const updates = Object.entries(validation.data).filter(
    ([, value]) => value !== undefined,
  ) as [keyof PractitionerUpdateInput, unknown][];

  if (updates.length === 0) {
    return NextResponse.json(
      { success: false, message: "At least one field is required" },
      { status: 400 },
    );
  }

  const connection = await db.getConnection();
  try {
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      `SELECT id, resource_type, active, identifier, name, telecom, gender, birth_date, address, qualification
       FROM practitioners
       WHERE id = ?`,
      [id],
    );

    if (existingRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Practitioner not found" },
        { status: 404 },
      );
    }

    const current = toPractitionerResource(existingRows[0]);
    const merged: practitionerType = {
      ...current,
      ...validation.data,
    };
    const nextHash = createPractitionerHash(merged);

    const assignments = updates.map(
      ([field]) => `${updateColumns[field]} = ?`,
    );
    const values: (string | number | null)[] = updates.map(([field, value]) => {
      if (field === "active") return value ? 1 : 0;
      if (jsonFields.has(field)) return JSON.stringify(value);
      return typeof value === "string" || typeof value === "number"
        ? value
        : null;
    });

    assignments.push("practitioner_hash = ?");
    values.push(nextHash);

    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE practitioners SET ${assignments.join(", ")} WHERE id = ?`,
      [...values, id],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Practitioner not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Practitioner updated successfully",
        data: merged,
      },
      { status: 200 },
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
      const duplicateMessage = errorMessage.includes("unique_doctor_id")
        ? "A practitioner with this Doctor ID already exists"
        : "A practitioner with these details already exists";

      return NextResponse.json(
        { success: false, message: duplicateMessage },
        { status: 409 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to update practitioner";
    console.error("PATCH Practitioner Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    connection.release();
  }
}
