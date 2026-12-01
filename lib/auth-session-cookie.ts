import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const SESSION_TOKEN_COOKIE_PATTERN =
  /^(?:__Secure-)?authjs\.session-token(?:\.\d+)?$/;

export function isSessionTokenCookie(name: string) {
  return SESSION_TOKEN_COOKIE_PATTERN.test(name);
}

export function sessionCookieSessionOnlyOptions(cookieName: string) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: cookieName.startsWith("__Secure-"),
    expires: undefined,
    maxAge: undefined,
  };
}

export async function hasSessionOnlyAuthSession(
  request: NextRequest,
  secret: string | string[] | undefined,
) {
  const secureSessionCookie = request.cookies
    .getAll()
    .some(
      (cookie) =>
        isSessionTokenCookie(cookie.name) &&
        cookie.name.startsWith("__Secure-"),
    );
  const cookieName = secureSessionCookie
    ? "__Secure-authjs.session-token"
    : "authjs.session-token";
  const token = await getToken({ req: request, cookieName, secret });

  return token?.rememberMe === false;
}

export function makeSessionOnlyResponse(response: Response) {
  const sessionOnlyResponse = new NextResponse(response.body, response);

  for (const cookie of sessionOnlyResponse.cookies.getAll()) {
    if (!isSessionTokenCookie(cookie.name)) continue;
    delete cookie.expires;
    delete cookie.maxAge;
    sessionOnlyResponse.cookies.set(cookie);
  }

  return sessionOnlyResponse;
}
