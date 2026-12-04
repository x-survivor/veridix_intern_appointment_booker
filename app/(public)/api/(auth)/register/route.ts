import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import db from "@/shared/lib/database/db";
import { hashPassword } from "@/shared/lib/hashPassword";
import { sendMail } from "@/shared/services/sentmail";
import { welcomeEmailTemplate } from "@/shared/utils/email-templates/welcome";
import { RowDataPacket } from "mysql2";

export const POST = async (req: NextRequest) => {
  const id = crypto.randomUUID();
  try {
    const body = await req.json();
    const schema = z.object({
      name: z.string().min(1, "Name is required"),
      email: z
        .string()
        .regex(
          /^(?:[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}|[a-zA-Z0-9_]+)$/,
          "Invalid email address",
        ),
      password: z
        .string()
        .min(6, "Password must be at least 6 characters long")
        .regex(
          /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)[A-Za-z\d]{6,}$/,
          "Password must contain at least one uppercase letter, one lowercase letter, and one number",
        ),
    });
    const { name, email, password } = await schema.parseAsync(body);
    const hashedPassword = await hashPassword(password);
    const [existingUser] = await db.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (existingUser.length > 0) {
      return NextResponse.json(
        { success: false, error: "User already exists on this Email" },
        { status: 409 },
      );
    }
    await db.query<RowDataPacket[]>(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
      [id, name, email, hashedPassword],
    );
    let emailSent = true;
    try {
      await sendMail(
        email,
        "Account Creation",
        welcomeEmailTemplate(name, email),
      );
    } catch (error) {
      emailSent = false;
      console.error("Sending email failed:", error);
    }

    return NextResponse.json({
      success: true,
      message: "User created successfully",
      emailSent,
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create user" },
      { status: 500 },
    );
  }
};
