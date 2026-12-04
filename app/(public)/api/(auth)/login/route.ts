import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import db from "@/shared/lib/database/db";
import { hashPassword } from "@/shared/lib/hashPassword";
import { RowDataPacket } from "mysql2";

export const POST = async (req: NextRequest) => {
  const schema = z.object({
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
  const { email, password } = await schema.parseAsync(await req.json());
  try {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 404 });
    }
    const user = rows[0];
    const isMatch = (await hashPassword(password)) === user.password;
    if (!isMatch) {
      return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 });
    }
    return NextResponse.json({ success: true, message: "Login successful" });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ success: false, error: "Failed to login" }, { status: 500 });
  }
};
