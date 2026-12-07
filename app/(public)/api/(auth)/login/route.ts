import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import db from "@/shared/lib/database/db";
import { verifyPassword } from "@/shared/lib/hashPassword";
import { RowDataPacket } from "mysql2";
import { setCookie } from "@/shared/utils/cookies";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  createAccessToken,
  createRefreshToken,
  REFRESH_TOKEN_COOKIE,
  REFRESH_TOKEN_TTL_SECONDS,
} from "@/shared/lib/jwt";

export const POST = async (req: NextRequest) => {
  try {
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
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: "Invalid email or password format" },
        { status: 400 },
      );
    }
    const { email, password } = parsed.data;
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT * FROM users WHERE email = ?",
      [email],
    );
    if (rows.length === 0) {
      return NextResponse.json({ success: false, error: "Invalid email" }, { status: 404 });
    }
    const user = rows[0];
    const isMatch = await verifyPassword(password, String(user.password));
    if (!isMatch) {
      return NextResponse.json({ success: false, error: "Invalid password" }, { status: 401 });
    }

    const authenticatedUser = {
      id: String(user.id),
      email: String(user.email),
    };
    const accessToken = createAccessToken(authenticatedUser);
    const refreshToken = createRefreshToken(authenticatedUser);

    await setCookie(ACCESS_TOKEN_COOKIE, accessToken, {
      maxAge: ACCESS_TOKEN_TTL_SECONDS,
    });
    await setCookie(REFRESH_TOKEN_COOKIE, refreshToken, {
      maxAge: REFRESH_TOKEN_TTL_SECONDS,
    });

    return NextResponse.json({
      success: true,
      message: "Login successful",
      user: {"email": user.email, "name": user.name},
      accessToken,
    });
  } catch (error) {
    console.error("Login failed:", error);
    return NextResponse.json({ success: false, error: "Failed to login" }, { status: 500 });
  }
};
