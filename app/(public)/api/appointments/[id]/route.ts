import { NextRequest, NextResponse as res } from "next/server";
import db from "@/shared/lib/database/db";
import { ResultSetHeader, RowDataPacket } from "mysql2";
import * as z from "zod";
import { getAuthenticatedUser, unauthorizedResponse } from "@/shared/lib/jwt";
import { appointmentSchema } from "@/shared/schemas/appointmentSchema";
import { getAppointmentLockName } from "@/shared/services/appointmentLock";
import isOverlapping from "@/shared/services/isOverlapping";
import { convertTime } from "@/shared/utils/convertTimeIntoMs";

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
  doctor_id: "doctor_id",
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

  const { id } = await params;
  let connection: Awaited<ReturnType<typeof db.getConnection>> | undefined;
  let transactionStarted = false;
  let lockAcquired = false;
  let lockName: string | undefined;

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

    connection = await db.getConnection();
    await connection.beginTransaction();
    transactionStarted = true;

    const [rows] = await connection.execute<RowDataPacket[]>(
      "SELECT id, doctor_name, date, start_time, duration, status FROM appointments WHERE id = ? FOR UPDATE",
      [id],
    );

    if (rows.length === 0) {
      return res.json(
        { success: false, message: "Appointment not found" },
        { status: 404 },
      );
    }

    const current = rows[0];
    const nextDoctor = validation.data.doctor_name ?? String(current.doctor_name);
    const nextDate = validation.data.date ?? String(current.date);
    const nextStartTime = validation.data.start_time ?? String(current.start_time);
    const nextDuration = validation.data.duration ?? Number(current.duration);
    const nextStatus = validation.data.status ?? String(current.status);
    const scheduleFieldsChanged =
      validation.data.doctor_name !== undefined ||
      validation.data.date !== undefined ||
      validation.data.start_time !== undefined ||
      validation.data.duration !== undefined;
    const shouldCheckOverlap =
      nextStatus === "booked" &&
      (String(current.status) !== "booked" ||
        scheduleFieldsChanged ||
        validation.data.status === "booked");

    if (shouldCheckOverlap) {
      lockName = getAppointmentLockName(nextDoctor, nextDate);
      const [lockRows] = await connection.query<RowDataPacket[]>(
        "SELECT GET_LOCK(?, 5) AS acquired",
        [lockName],
      );
      if (lockRows[0]?.acquired !== 1) {
        return res.json(
          { success: false, message: "Booking is busy. Please try again." },
          { status: 503 },
        );
      }
      lockAcquired = true;

      const { startTime, endTime } = convertTime(
        nextDate,
        nextStartTime,
        nextDuration,
      );
      const overlap = await isOverlapping(
        startTime,
        endTime,
        nextDoctor,
        nextDate,
        connection,
        id,
      );
      if (overlap?.status) {
        return res.json(
          { success: false, message: overlap.message },
          { status: 409 },
        );
      }
    }

    const assignments = updates.map(
      ([field]) => `${updateColumns[field as keyof AppointmentUpdate]} = ?`,
    );
    const values = updates.map(([, value]) => value ?? null);
    const [result] = await connection.execute<ResultSetHeader>(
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

    await connection.commit();
    transactionStarted = false;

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
  } finally {
    if (connection) {
      if (transactionStarted) {
        try {
          await connection.rollback();
        } catch (error) {
          console.error("Failed to roll back appointment update:", error);
        }
      }
      if (lockAcquired && lockName) {
        try {
          await connection.query("SELECT RELEASE_LOCK(?)", [lockName]);
        } catch (error) {
          console.error("Failed to release appointment lock:", error);
        }
      }
      connection.release();
    }
  }
}
