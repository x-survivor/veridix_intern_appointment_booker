import { NextRequest, NextResponse } from "next/server";
import { RowDataPacket } from "mysql2";
import { format, isValid } from "date-fns";
import { z } from "zod";
import db from "@/shared/lib/database/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import type { practitionerType } from "@/shared/constants/types/practitionerType";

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

export async function GET(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();

  const connection = await db.getConnection();
  try {
    const searchParams = request.nextUrl.searchParams;
    const rawPage = Number(searchParams.get("page") ?? 1);
    const rawLimit = Number(searchParams.get("limit") ?? 10);
    const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
    const limit =
      Number.isInteger(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 100) : 10;
    const offset = (page - 1) * limit;

    const rawQuery = searchParams.get("q")?.trim();
    let whereClause = "";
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
      whereClause = `WHERE doctor_id LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(name, '$[0].family')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(name, '$[0].given[0]')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(qualification, '$[0].code.text')) LIKE ?
        OR JSON_UNQUOTE(JSON_EXTRACT(address, '$[0].city')) LIKE ?`;
      filterValues.push(pattern, pattern, pattern, pattern, pattern);
    }

    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT id, resource_type, active, identifier, name, telecom, gender, birth_date, address, qualification
       FROM practitioners
       ${whereClause}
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
  const connection = await db.getConnection();

  try {
    const data = await request.json();
    return NextResponse.json({ data });
  } catch (error) {
    throw error;
  } finally {
    connection.release();
  }
}
