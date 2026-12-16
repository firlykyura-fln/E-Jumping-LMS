import type { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import AuditLog from "@/models/AuditLog";
import { catatLog, infoKlien } from "@/lib/auditCore";

const BATAS_GAGAL = 5;
const JENDELA_MENIT = 15;

export const authOptions: AuthOptions = {
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("Username dan password wajib diisi");
        }

        await connectDB();

        const username = credentials.username.trim();
        const klien = infoKlien(req?.headers);
        const dasar = {
          kategori: "auth" as const,
          entitas: "login",
          metode: "POST",
          path: "/login",
          aktorUsername: username,
          ...klien,
        };

        // Kunci sementara bila terlalu banyak percobaan gagal
        const gagal = await AuditLog.countDocuments({
          kategori: "auth",
          status: "gagal",
          aktorUsername: username,
          createdAt: { $gte: new Date(Date.now() - JENDELA_MENIT * 60 * 1000) },
        });
        if (gagal >= BATAS_GAGAL) {
          await catatLog({
            ...dasar,
            aktorNama: username,
            aksi: "Login diblokir sementara (terlalu banyak percobaan gagal)",
            level: "danger",
            status: "ditolak",
          });
          throw new Error(
            `Terlalu banyak percobaan login. Coba lagi ${JENDELA_MENIT} menit lagi.`
          );
        }

        const user = await User.findOne({ username });

        if (!user) {
          await catatLog({
            ...dasar,
            aktorNama: username,
            aksi: "Login gagal (username tidak terdaftar)",
            level: "warning",
            status: "gagal",
          });
          throw new Error("Username atau password salah");
        }

        const isValid = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isValid) {
          await catatLog({
            ...dasar,
            aktorId: user._id.toString(),
            aktorNama: user.name,
            aktorRole: user.role,
            aktorJabatan: user.jabatan,
            aksi: "Login gagal (password salah)",
            level: "warning",
            status: "gagal",
          });
          throw new Error("Username atau password salah");
        }

        await catatLog({
          ...dasar,
          aktorId: user._id.toString(),
          aktorNama: user.name,
          aktorRole: user.role,
          aktorJabatan: user.jabatan,
          aksi: "Login berhasil",
          level: "info",
          status: "berhasil",
        });

        return {
          id: user._id.toString(),
          username: user.username,
          name: user.name,
          email: user.email,
          role: user.role,
          jabatan: user.jabatan,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = user.username;
        token.role = user.role;
        token.jabatan = user.jabatan;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.username = token.username;
        session.user.role = token.role;
        session.user.jabatan = token.jabatan;
      }
      return session;
    },
  },
  events: {
    async signOut({ token }) {
      await catatLog({
        aktorId: token?.id as string | undefined,
        aktorNama: (token?.name as string) || (token?.username as string),
        aktorUsername: token?.username as string,
        aktorRole: token?.role as string,
        aktorJabatan: token?.jabatan as string | undefined,
        aksi: "Logout",
        kategori: "auth",
        entitas: "login",
        level: "info",
        status: "berhasil",
      });
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
};
