import { NextRequest, NextResponse } from "next/server";
import { setCookie } from "@/shared/utils/cookies";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  createAccessToken,
  REFRESH_TOKEN_COOKIE,
  verifyRefreshToken,
} from "@/shared/lib/jwt";

export async function POST(request: NextRequest) {
  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const user = refreshToken ? verifyRefreshToken(refreshToken) : null;

  if (!user) {
    return NextResponse.json(
      { success: false, error: "Refresh token is missing, invalid, or expired" },
      { status: 401 },
    );
  }

  const accessToken = createAccessToken({ id: user.sub, email: user.email });
  await setCookie(ACCESS_TOKEN_COOKIE, accessToken, {
    maxAge: ACCESS_TOKEN_TTL_SECONDS,
  });

  return NextResponse.json({
    success: true,
    message: "Access token refreshed",
    accessToken,
  });
}
