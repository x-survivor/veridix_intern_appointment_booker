import { NextResponse } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
} from "@/shared/lib/jwt";
import { setCookie } from "@/shared/utils/cookies";

export async function POST() {
  await Promise.all([
    setCookie(ACCESS_TOKEN_COOKIE, "", { maxAge: 0 }),
    setCookie(REFRESH_TOKEN_COOKIE, "", { maxAge: 0 }),
  ]);

  return NextResponse.json({ success: true, message: "Logged out successfully" });
}
