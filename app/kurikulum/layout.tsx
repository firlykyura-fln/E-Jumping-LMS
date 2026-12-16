import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";
import PetugasSidebar, { PetugasMenu } from "@/components/PetugasSidebar";

const menu: PetugasMenu[] = [
  { href: "/kurikulum/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/kurikulum/guru", label: "Lihat Guru", icon: "guru" },
  { href: "/kurikulum/siswa", label: "Lihat Siswa", icon: "siswa" },
  { href: "/kurikulum/jadwal", label: "Lihat Jadwal", icon: "jadwal" },
  { href: "/kurikulum/materi", label: "Lihat Materi", icon: "materi" },
  { href: "/kurikulum/tugas", label: "Lihat Tugas", icon: "tugas" },
  { href: "/kurikulum/ujian", label: "Lihat Ujian", icon: "ujian" },
  { href: "/kurikulum/proyek", label: "Lihat Proyek", icon: "proyek" },
  { href: "/kurikulum/nilai", label: "Nilai", icon: "nilai" },
];

export default async function KurikulumLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (
    !session ||
    session.user.role !== "petugas" ||
    session.user.jabatan !== "Kurikulum"
  ) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen lms-shell">
      <PetugasSidebar
        name={session.user.name ?? session.user.username}
        jabatan="Kurikulum"
        sectionLabel="Menu Kurikulum"
        menu={menu}
      />
      <main className="flex-1 min-h-screen">{children}</main>
    </div>
  );
}
