import { NextResponse, type NextRequest } from "next/server";

export async function proxy(_request: NextRequest) {
  const token = await _request.headers.get("Authorization") || _request.cookies.get("accessToken")?.value;
  if (!token) {
    return NextResponse.redirect(new URL("/login", _request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/appointments/:path*", "/api/appointments/:path*"],
};
