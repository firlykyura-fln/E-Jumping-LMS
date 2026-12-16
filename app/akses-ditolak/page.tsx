import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { catatLog, infoKlien } from "@/lib/auditCore";

export const dynamic = "force-dynamic";

export default async function AksesDitolakPage({
  searchParams,
}: {
  searchParams: { dari?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  // Hanya terima path internal agar log tidak berisi teks sembarangan
  const dari = (searchParams.dari || "").startsWith("/")
    ? (searchParams.dari as string).slice(0, 200)
    : "-";

  await catatLog({
    aktorId: session.user.id,
    aktorNama: session.user.name || session.user.username,
    aktorUsername: session.user.username,
    aktorRole: session.user.role,
    aktorJabatan: session.user.jabatan,
    aksi: `Mencoba membuka halaman yang bukan haknya (${dari})`,
    kategori: "akses",
    entitas: "halaman",
    level: "danger",
    status: "ditolak",
    metode: "GET",
    path: dari,
    ...infoKlien(headers()),
  });

  return (
    <div className="min-h-screen flex items-center justify-center bg-bgmain px-6">
      <div className="lms-card-hl max-w-md w-full p-10 text-center">
        <p className="text-6xl font-black italic text-accent leading-none">403</p>
        <h1 className="mt-4 text-xl font-extrabold uppercase text-ink">Akses Ditolak</h1>
        <p className="mt-3 text-sm text-gray-400 leading-relaxed">
          Kamu tidak punya izin untuk membuka halaman ini. Percobaan ini sudah
          tercatat di riwayat aktivitas sistem.
        </p>
        <Link href="/" className="btn-accent inline-block mt-8">
          Kembali ke Halamanku
        </Link>
      </div>
    </div>
  );
}
