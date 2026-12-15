import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import type { z } from "zod";
import db from "@/shared/lib/database/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { clientsSchema } from "@/shared/schemas/clientsSchema";
import { createPatientHash } from "@/shared/utils/hashData";

const patientUpdateSchema = clientsSchema.partial().strict();

type PatientUpdate = z.infer<typeof patientUpdateSchema>;

const updateColumns: Record<keyof PatientUpdate, string> = {
  name: "name",
  email: "email",
  phone: "phone",
  sex: "sex",
  dob: "dob",
  country: "country",
  state: "state",
  city: "city",
  street_address: "street_address",
};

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

  const validation = patientUpdateSchema.safeParse(body);
  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        message: "Validation failed",
        errors: validation.error.issues,
      },
      { status: 400 },
    );
  }

  const updates = Object.entries(validation.data).filter(
    ([, value]) => value !== undefined,
  ) as [keyof PatientUpdate, unknown][];

  if (updates.length === 0) {
    return NextResponse.json(
      { success: false, message: "At least one field is required" },
      { status: 400 },
    );
  }

  const connection = await db.getConnection();
  try {
    const [existingRows] = await connection.execute<RowDataPacket[]>(
      "SELECT name, email, phone, sex, dob, country, state, city FROM patients WHERE id = ? AND deleted_at IS NULL",
      [id],
    );

    if (existingRows.length === 0) {
      return NextResponse.json(
        { success: false, message: "Patient not found" },
        { status: 404 },
      );
    }

    const current = existingRows[0];
    const nextHash = createPatientHash({
      name: validation.data.name ?? String(current.name),
      email:
        validation.data.email !== undefined
          ? validation.data.email
          : (current.email as string | null),
      phone: validation.data.phone ?? String(current.phone),
      sex: validation.data.sex ?? current.sex,
      dob: validation.data.dob ?? (current.dob as string | Date),
      country: validation.data.country ?? String(current.country),
      state: validation.data.state ?? String(current.state),
      city: validation.data.city ?? String(current.city),
    });

    const assignments = updates.map(([field]) => `${updateColumns[field]} = ?`);
    const values: (string | Date | null)[] = updates.map(([field, value]) => {
      if (field === "dob" && typeof value === "string") {
        return new Date(value);
      }
      return typeof value === "string" ? value : null;
    });

    assignments.push("patient_hash = ?");
    values.push(nextHash);

    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE patients SET ${assignments.join(", ")} WHERE id = ?`,
      [...values, id],
    );

    if (result.affectedRows === 0) {
      return NextResponse.json(
        { success: false, message: "Patient not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      { success: true, message: "Patient updated successfully", id },
      { status: 200 },
    );
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "ER_DUP_ENTRY"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "A patient with these details already exists",
        },
        { status: 409 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to update patient";
    console.error("PATCH Patient Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  } finally {
    connection.release();
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();
  const connection = await db.getConnection();

  try {
    const { id } = await params;
    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT * FROM patients WHERE id = ? AND deleted_at IS NULL",
      [id],
    );
    if (rows.length === 0) {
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
    return NextResponse.json(
      {
        success: true,
        message: "",
        data: rows[0],
        rows,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    console.error("GET Patient Error:", error);
    return NextResponse.json(
      {
        success: false,
        message,
      },
      {
        status: 500,
      },
    );
  } finally {
    connection.release();
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string | number }> },
) {
  if (!getAuthenticatedUser(request)) return unauthorizedResponse();
  const connection = await db.getConnection();

  try {
    const { id } = await params;
    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE patients SET deleted_at=NOW() WHERE id = ?`,
      [id],
    );
    if (result.affectedRows === 0) {
      return NextResponse.json(
        {
          success: false,
          message: "Failed to Delete the Patient",
        },
        {
          status: 500,
        },
      );
    }
    return NextResponse.json(
      {
        success: true,
        message: "Patient Deleted",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Something went wrong";
    console.error("GET Patient Error:", error);
    return NextResponse.json(
      {
        success: false,
        message,
      },
      {
        status: 500,
      },
    );
  } finally {
    if (connection) {
      connection.release();
    }
  }
}
