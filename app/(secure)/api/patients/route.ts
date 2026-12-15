import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { clientsSchema } from "@/shared/schemas/clientsSchema";
import db from "@/shared/lib/database/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import { duplicationCheckForPatients } from "@/shared/utils/duplicationCheckUtility";
import { createPatientHash } from "@/shared/utils/hashData";

export async function GET(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();
  const connection = await db.getConnection();
  try {
    const page = Math.max(
      1,
      Number(request.nextUrl.searchParams.get("page") ?? 1),
    );
    const limit = Math.max(
      1,
      Number(request.nextUrl.searchParams.get("limit") ?? 10),
    );
    const offset = (page - 1) * limit;
    const q = request.nextUrl.searchParams.get("q") ?? "";
    const whereClause = (q) ? `WHERE deleted_at IS NULL AND (name LIKE ? OR city LIKE ?)` : "WHERE deleted_at IS NULL";
     const filterValues = q ? [`%${q}%`, `%${q}%`] : [];
    const [rows] = await connection.execute<RowDataPacket[]>(
      `SELECT * FROM patients ${whereClause} ORDER BY id DESC LIMIT ? OFFSET ?`,
      [...filterValues, limit, offset],
    );

    if (rows.length <= 0) {
      return NextResponse.json(
        {
          success: false,
          message: "No Patient Found",
        },
        {
          status: 404,
        },
      );
    }

    const [count] = await db.execute<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM patients ${whereClause}`,
      [...filterValues],
    );

    const { total } = count[0];
    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      success: true,
      rows,
      total,
      pagination: {
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch patients";
    console.error(message);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function POST(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();
  const validation = clientsSchema.safeParse(await request.json());
  const connection = await db.getConnection();
  try {
    const created_at = new Date();
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: validation.error.issues[0].message },
        { status: 400 },
      );
    }

    const {
      name,
      email,
      phone,
      sex,
      dob,
      country,
      state,
      city,
      street_address,
    } = validation.data;
    const duplicationCheck = await duplicationCheckForPatients(
      validation.data,
      connection,
    );

    if (duplicationCheck) {
      return NextResponse.json(
        { success: false, message: "This patient already exist" },
        { status: 409 },
      );
    }
    const hashData = createPatientHash(validation.data);
    const dateOfBirth = new Date(dob);
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO patients (name, email, phone, sex, dob, country, state, city, street_address, created_at, patient_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      [
        name,
        email,
        phone,
        sex,
        dateOfBirth,
        country,
        state,
        city,
        street_address,
        created_at,
        hashData,
      ].map((value) => value ?? null),
    );
    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Failed to create Patient" },
        { status: 500 },
      );
    }
    return NextResponse.json(
      { success: true, message: "Patient Added" },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof Error) {
      console.error(error.message);
      return NextResponse.json(
        { success: false, message: error.message },
        { status: 500 },
      );
    }
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
