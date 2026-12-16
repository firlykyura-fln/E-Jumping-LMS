import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";

export async function requireSiswaSession() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "siswa") {
    return null;
  }
  return session;
}
