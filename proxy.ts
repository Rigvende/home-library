import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

const { auth } = NextAuth(authConfig);

export const proxy = auth;

export const config = {
  matcher: [
    "/library/:path*",
    "/shelves/:path*",
    "/books/:path*",
    "/discover/:path*",
    "/users/:path*",
    "/login",
    "/register",
    "/api/library/:path*",
  ],
};
