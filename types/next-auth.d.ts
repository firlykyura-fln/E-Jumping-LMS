import { DefaultSession, DefaultUser } from "next-auth";
import { DefaultJWT } from "next-auth/jwt";

export type AppRole = "admin" | "guru" | "siswa" | "petugas";

declare module "next-auth" {
  interface User extends DefaultUser {
    id: string;
    username: string;
    role: AppRole;
    jabatan?: string;
  }

  interface Session extends DefaultSession {
    user: {
      id: string;
      username: string;
      role: AppRole;
      jabatan?: string;
      name?: string | null;
      email?: string | null;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    username: string;
    role: AppRole;
    jabatan?: string;
  }
}
