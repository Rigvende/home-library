import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { compare } from "bcryptjs";
import { authConfig } from "./auth.config";
import { db } from "./db";
import { findUserByUsername } from "./lib/username";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        username: { type: "text" },
        password: { type: "password" },
        rememberMe: { type: "text" },
      },
      async authorize(credentials) {
        const username = String(credentials.username ?? "");
        const password = String(credentials.password ?? "");
        const rememberMe = credentials.rememberMe !== "false";
        if (!username.trim() || !password) return null;

        const user = findUserByUsername(db, username);
        if (!user) return null;

        const valid = await compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: String(user.id),
          email: user.email,
          name: user.name,
          rememberMe,
        };
      },
    }),
  ],
});
