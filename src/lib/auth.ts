import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const SESSION_COOKIE_NAME = "picksy_session";

export interface SessionUser {
  userId: string;
  name: string;
  email: string;
  profileImage?: string;
}

function getSecretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET environment variable is required in production.");
    }
    // Development-only fallback so local dev works out of the box
    return new TextEncoder().encode("picksy-dev-only-secret-change-in-env-local");
  }
  return new TextEncoder().encode(secret);
}

/**
 * Create a signed JWT session token for the authenticated user.
 */
export async function createSessionToken(
  user: SessionUser,
  rememberMe = false
): Promise<string> {
  const expiresIn = rememberMe ? "30d" : "1d";

  return new SignJWT({
    userId: user.userId,
    name: user.name,
    email: user.email,
    profileImage: user.profileImage || "",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(getSecretKey());
}

/**
 * Verify a JWT session token and return the user payload, or null if invalid/expired.
 */
export async function verifySessionToken(
  token: string
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (
      typeof payload.userId !== "string" ||
      typeof payload.name !== "string" ||
      typeof payload.email !== "string"
    ) {
      return null;
    }

    return {
      userId: payload.userId,
      name: payload.name,
      email: payload.email,
      profileImage:
        typeof payload.profileImage === "string" ? payload.profileImage : "",
    };
  } catch {
    return null;
  }
}

/**
 * Read and verify the current user session from a NextRequest or Next.js cookies().
 */
export async function getSession(
  request?: NextRequest
): Promise<SessionUser | null> {
  let token: string | undefined;

  if (request) {
    token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  } else {
    const cookieStore = await cookies();
    token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  }

  if (!token) return null;
  return verifySessionToken(token);
}

function shouldUseSecureCookie(): boolean {
  if (process.env.NODE_ENV !== "production") return false;
  // Use HTTPS-only cookies in production; allow local HTTP only when explicitly configured with http://
  if (process.env.NEXT_PUBLIC_APP_URL?.startsWith("http://")) return false;
  return true;
}

/**
 * Attach the HTTP-only session cookie to a NextResponse.
 */
export function setSessionCookie(
  response: NextResponse,
  token: string,
  rememberMe = false
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    ...(rememberMe ? { maxAge: 30 * 24 * 60 * 60 } : {}),
  });
}

/**
 * Clear the authentication session cookie.
 */
export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: shouldUseSecureCookie(),
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

/**
 * Verify whether the authenticated user owns a given product listing.
 */
export function isProductOwner(
  product: { sellerId?: { toString(): string } | string | null; seller?: string },
  session: SessionUser
): boolean {
  if (product.sellerId) {
    return product.sellerId.toString() === session.userId;
  }
  return (
    typeof product.seller === "string" &&
    product.seller.trim().toLowerCase() === session.name.trim().toLowerCase()
  );
}
