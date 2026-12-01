import type { NextAuthConfig } from "next-auth";

export function shouldPersistSession(rememberMe: boolean | undefined) {
  return rememberMe !== false;
}

export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  providers: [],
  callbacks: {
    authorized({ auth, request }) {
      const { pathname } = request.nextUrl;
      const loggedIn = !!auth?.user;
      const isProtected =
        pathname.startsWith("/library") ||
        pathname.startsWith("/api/library");

      if (isProtected) {
        return loggedIn;
      }

      if (loggedIn && (pathname === "/login" || pathname === "/register")) {
        return Response.redirect(new URL("/library", request.nextUrl));
      }

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.rememberMe = user.rememberMe ?? true;
      }
      return token;
    },
    session({ session, token }) {
      session.rememberMe = shouldPersistSession(token.rememberMe);
      if (session.user) {
        session.user.id = String(token.id ?? "");
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
