import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { clientsSchema } from "@/shared/schemas/clientsSchema";
import db from "@/shared/lib/database/db";
import { ResultSetHeader } from "mysql2";

export function GET() {}

export async function POST(request: NextRequest) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();
  const connection = await db.getConnection();
  try {
    const created_at = new Date();
    const validation = clientsSchema.safeParse(await request.json());
    if (!validation.success) {
      return NextResponse.json(
        { success: false, message: validation.error.issues },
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
    const dateOfBirth = new Date(dob);
    const [result] = await connection.execute<ResultSetHeader>(
      "INSERT INTO patients (name, email, phone, sex, dob, country, state, city, street_address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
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
      ].map((value) => value ?? null),
    );
    if (result.affectedRows === 0) {
      return {
        success: false,
        message: "Failed to create Patient",
        status: 500,
      };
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
