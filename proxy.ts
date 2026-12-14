import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_TOKEN_COOKIE,
  ACCESS_TOKEN_TTL_SECONDS,
  createAccessToken,
  getAuthenticatedUser,
  REFRESH_TOKEN_COOKIE,
  unauthorizedResponse,
  verifyRefreshToken,
} from "@/shared/lib/jwt";

export function proxy(request: NextRequest) {
  if (getAuthenticatedUser(request)) {
    return NextResponse.next();
  }

  const refreshToken = request.cookies.get(REFRESH_TOKEN_COOKIE)?.value;
  const refreshUser = refreshToken ? verifyRefreshToken(refreshToken) : null;
  if (refreshUser) {
    const accessToken = createAccessToken({
      id: refreshUser.sub,
      email: refreshUser.email,
    });
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("authorization", `Bearer ${accessToken}`);

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.cookies.set(ACCESS_TOKEN_COOKIE, accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ACCESS_TOKEN_TTL_SECONDS,
    });
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/api/")) {
    return unauthorizedResponse();
  }

  return NextResponse.redirect(new URL("/login", request.url));
}

export const config = {
  matcher: ["/appointments/:path*", "/clients/:path*", "/practitioner/:path*"],
};
