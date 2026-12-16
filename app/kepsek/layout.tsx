import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/authOptions";
import PetugasSidebar, { PetugasMenu } from "@/components/PetugasSidebar";

const menu: PetugasMenu[] = [
  { href: "/kepsek/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/kepsek/guru", label: "Lihat Guru", icon: "guru" },
  { href: "/kepsek/siswa", label: "Lihat Siswa", icon: "siswa" },
  { href: "/kepsek/jadwal", label: "Lihat Jadwal", icon: "jadwal" },
  { href: "/kepsek/nilai", label: "Lihat Nilai", icon: "nilai" },
  { href: "/kepsek/proyek", label: "Lihat Proyek", icon: "proyek" },
  { href: "/kepsek/summary-proyek", label: "Summary Proyek", icon: "summary" },
  { href: "/kepsek/download-laporan", label: "Download Laporan", icon: "download" },
];

export default async function KepsekLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (
    !session ||
    session.user.role !== "petugas" ||
    session.user.jabatan !== "Kepala Sekolah"
  ) {
    redirect("/login");
  }

  return (
    <div className="flex min-h-screen lms-shell">
      <PetugasSidebar
        name={session.user.name ?? session.user.username}
        jabatan="Kepala Sekolah"
        sectionLabel="Menu Kepsek"
        menu={menu}
      />
      <main className="flex-1 min-h-screen">{children}</main>
    </div>
  );
}
