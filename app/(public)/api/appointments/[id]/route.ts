import { NextRequest, NextResponse as res } from "next/server";
import db from "@/shared/lib/database/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import * as z from "zod";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { appointmentSchema } from "@/shared/schemas/appointmentSchema";

const appointmentUpdateSchema = appointmentSchema
  .partial()
  .extend({
    status: z.enum(["completed", "cancelled", "booked"]).optional(),
  })
  .strict();

type AppointmentUpdate = z.infer<typeof appointmentUpdateSchema>;

const updateColumns: Record<keyof AppointmentUpdate, string> = {
  patient_name: "patient_name",
  patient_phone: "patient_phone",
  doctor_name: "doctor_name",
  date: "date",
  start_time: "start_time",
  duration: "duration",
  reason: "reason",
  status: "status",
};

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getAuthenticatedUser(req)) return unauthorizedResponse();

  const { id } = await params;
  try {
    const [rows] = await db.execute<RowDataPacket[]>(
      "SELECT * FROM appointments WHERE id = ?",
      [id],
    );
    if (rows.length === 0) {
      return res.json(
        {
          success: false,
          message: "Appointment not found",
        },
        {
          status: 404,
        },
      );
    }
    return res.json(
      {
        success: true,
        data: rows[0],
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET Appointment Error:", error);
    return res.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!getAuthenticatedUser(req)) return unauthorizedResponse();

  try {
    const validation = appointmentUpdateSchema.safeParse(await req.json());
    if (!validation.success) {
      return res.json(
        {
          success: false,
          message: "Validation failed",
          errors: validation.error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
        { status: 400 },
      );
    }

    const updates = Object.entries(validation.data).filter(
      ([, value]) => value !== undefined,
    );
    if (updates.length === 0) {
      return res.json(
        { success: false, message: "At least one changed field is required" },
        { status: 400 },
      );
    }

    const { id } = await params;
    const [rows] = await db.execute<RowDataPacket[]>(
      "SELECT id FROM appointments WHERE id = ?",
      [id],
    );

    if (rows.length === 0) {
      return res.json(
        { success: false, message: "Appointment not found" },
        { status: 404 },
      );
    }

    const assignments = updates.map(
      ([field]) => `${updateColumns[field as keyof AppointmentUpdate]} = ?`,
    );
    const values = updates.map(([, value]) => value ?? null);
    const [result] = await db.execute<ResultSetHeader>(
      `UPDATE appointments SET ${assignments.join(", ")} WHERE id = ?`,
      [...values, id],
    );

    if (result.affectedRows === 0) {
      return res.json(
        {
          success: false,
          message: "Appointment status was modified by another request",
        },
        { status: 409 },
      );
    }

    return res.json(
      {
        success: true,
        message: "Appointment updated successfully",
        id,
      },
      { status: 200 },
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.json(
        {
          success: false,
          message: "Validation failed",
          errors: error.issues.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        },
        { status: 400 },
      );
    }

    console.error("PATCH Appointment Error:", error);

    return res.json(
      { success: false, message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
