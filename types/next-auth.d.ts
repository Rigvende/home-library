import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    rememberMe: boolean;
    user: {
      id: string;
    } & DefaultSession["user"];
  }

  interface User {
    rememberMe?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    rememberMe?: boolean;
  }
}
