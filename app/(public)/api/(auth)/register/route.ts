import { z } from "zod";
import { NextRequest, NextResponse } from "next/server";
import db from "@/shared/lib/database/db";
import { hashPassword } from "@/shared/lib/hashPassword";
import { sendMail } from "@/shared/services/sentmail";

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
    await db.query(
      "INSERT INTO users (id, name, email, password) VALUES (?, ?, ?, ?)",
      [id, name, email, hashedPassword],
    );

    let emailSent = true;
    try {
      await sendMail(
        email,
        "Account Creation",
        `<b>Hello, ${name}</b><br/> Your account has been created successfully. <br/> Email: ${email}<br/>`,
      );
    } catch (error) {
      emailSent = false;
      console.error("Registration email failed:", error);
    }

    return NextResponse.json({
      message: "User created successfully",
      emailSent,
    });
  } catch (error) {
    console.error("Registration failed:", error);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 },
    );
  }
};
