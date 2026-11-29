import type { NextAuthConfig } from "next-auth";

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
        pathname.startsWith("/shelves") ||
        pathname.startsWith("/books") ||
        pathname.startsWith("/discover") ||
        pathname.startsWith("/users") ||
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
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
