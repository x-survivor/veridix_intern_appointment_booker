import { NextRequest, NextResponse } from "next/server";
import { ResultSetHeader } from "mysql2";
import type { z } from "zod";
import db from "@/shared/lib/database/db";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { clientsSchema } from "@/shared/schemas/clientsSchema";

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

  try {
    const validation = patientUpdateSchema.safeParse(await request.json());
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
    );

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, message: "At least one field is required" },
        { status: 400 },
      );
    }

    const assignments = updates.map(
      ([field]) => `${updateColumns[field as keyof PatientUpdate]} = ?`,
    );
    const values = updates.map(([field, value]) => {
      if (field === "dob" && typeof value === "string") {
        return new Date(value);
      }
      return value ?? null;
    });

    const [result] = await db.execute<ResultSetHeader>(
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
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { success: false, message: "Malformed JSON in request body" },
        { status: 400 },
      );
    }

    const message =
      error instanceof Error ? error.message : "Failed to update patient";
    console.error("PATCH Patient Error:", error);
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
