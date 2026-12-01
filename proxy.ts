import NextAuth from "next-auth";
import {
  NextResponse,
  type NextFetchEvent,
  type NextMiddleware,
  type NextRequest,
} from "next/server";
import { authConfig } from "./auth.config";
import {
  hasSessionOnlyAuthSession,
  makeSessionOnlyResponse,
} from "./lib/auth-session-cookie";

const { auth } = NextAuth(authConfig);

const authMiddleware = auth((() => NextResponse.next()) as NextMiddleware);

export async function proxy(request: NextRequest, event: NextFetchEvent) {
  const sessionOnly = await hasSessionOnlyAuthSession(
    request,
    process.env.AUTH_SECRET,
  );
  const response = await authMiddleware(request, event);

  if (!response) return response;
  return sessionOnly
    ? makeSessionOnlyResponse(response)
    : response;
}

export const config = {
  matcher: [
    "/library/:path*",
    "/books/:path*",
    "/discover/:path*",
    "/users/:path*",
    "/login",
    "/register",
    "/api/library/:path*",
  ],
};
