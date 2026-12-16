import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { authOptions } from "@/lib/authOptions";
import Landing from "@/components/landing/Landing";

export const metadata: Metadata = {
  title: "E-Jumping Platform | LMS Sekolah",
  description:
    "Belajar, mengajar, dan mengelola sekolah dalam satu platform: jadwal, materi, tugas, kuis, ujian online, nilai, dan laporan.",
};

export default async function HomePage() {
  const session = await getServerSession(authOptions);

  // Pengunjung yang belum login melihat landing page
  if (!session) {
    return <Landing />;
  }

  if (session.user.role === "admin") {
    redirect("/admin/dashboard");
  }

  if (session.user.role === "guru") {
    redirect("/guru/dashboard");
  }

  if (session.user.role === "siswa") {
    redirect("/siswa/dashboard");
  }

  if (session.user.role === "petugas") {
    if (session.user.jabatan === "Kurikulum") redirect("/kurikulum/dashboard");
    if (session.user.jabatan === "Kepala Sekolah") redirect("/kepsek/dashboard");
  }

  redirect("/login");
}
