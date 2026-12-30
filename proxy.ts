import { NextRequest, NextResponse } from "next/server";
import { getSessionCookie } from "better-auth/cookies";

export function proxy(request: NextRequest) {
  const sessionCookie = getSessionCookie(request);
  if (sessionCookie) return NextResponse.next();
  const signIn = new URL("/signin", request.url);
  signIn.searchParams.set("redirect", `${request.nextUrl.pathname}${request.nextUrl.search}`);
  signIn.searchParams.set("reason", "auth-required");
  return NextResponse.redirect(signIn);
}

export const config = { matcher: ["/product/:path*", "/profile/:path*"] };
