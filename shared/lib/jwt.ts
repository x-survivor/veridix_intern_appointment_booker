import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const ACCESS_TOKEN_COOKIE = "accessToken";
export const ACCESS_TOKEN_TTL_SECONDS = 60 * 15;
export const REFRESH_TOKEN_COOKIE = "refreshToken";
export const REFRESH_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

export type TokenPayload = {
  sub: string;
  email: string;
  iat: number;
  exp: number;
  tokenType: "access" | "refresh";
};

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("JWT_SECRET must be set to at least 32 characters.");
  }
  return secret;
}

function base64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

function createToken(
  user: { id: string; email: string },
  tokenType: TokenPayload["tokenType"],
  ttlSeconds: number,
) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const payload = base64Url(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      iat: issuedAt,
      exp: issuedAt + ttlSeconds,
      tokenType,
    }),
  );
  const unsignedToken = `${header}.${payload}`;
  const signature = createHmac("sha256", getJwtSecret())
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
}

function verifyToken(
  token: string,
  expectedType: TokenPayload["tokenType"],
): TokenPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [headerPart, payloadPart, signaturePart] = parts;
    const header = JSON.parse(Buffer.from(headerPart, "base64url").toString());
    if (header.alg !== "HS256" || header.typ !== "JWT") return null;

    const unsignedToken = `${headerPart}.${payloadPart}`;
    const expectedSignature = createHmac("sha256", getJwtSecret())
      .update(unsignedToken)
      .digest();
    const receivedSignature = Buffer.from(signaturePart, "base64url");
    if (
      receivedSignature.length !== expectedSignature.length ||
      !timingSafeEqual(receivedSignature, expectedSignature)
    ) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString());
    const now = Math.floor(Date.now() / 1000);
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.iat !== "number" ||
      typeof payload.exp !== "number" ||
      payload.tokenType !== expectedType ||
      payload.exp <= now
    ) {
      return null;
    }

    return payload as TokenPayload;
  } catch {
    return null;
  }
}

export function createAccessToken(user: { id: string; email: string }) {
  return createToken(user, "access", ACCESS_TOKEN_TTL_SECONDS);
}

export function verifyAccessToken(token: string) {
  return verifyToken(token, "access");
}

export function createRefreshToken(user: { id: string; email: string }) {
  return createToken(user, "refresh", REFRESH_TOKEN_TTL_SECONDS);
}

export function verifyRefreshToken(token: string) {
  return verifyToken(token, "refresh");
}

export function getAuthenticatedUser(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  const bearerToken = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const cookieToken = request.cookies.get(ACCESS_TOKEN_COOKIE)?.value;
  const cookieUser = cookieToken ? verifyAccessToken(cookieToken) : null;
  if (cookieUser) return cookieUser;

  return bearerToken ? verifyAccessToken(bearerToken) : null;
}

export function unauthorizedResponse() {
  return NextResponse.json(
    { success: false, error: "Unauthorized" },
    { status: 401 },
  );
}
