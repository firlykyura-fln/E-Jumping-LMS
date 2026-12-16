import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { catatLog, infoKlien } from "@/lib/auditCore";
import type { KategoriLog } from "@/models/AuditLog";

const MUTASI = new Set(["POST", "PUT", "PATCH", "DELETE"]);

const KATA_KERJA: Record<string, string> = {
  GET: "mengakses",
  POST: "menambah",
  PUT: "mengubah",
  PATCH: "mengubah",
  DELETE: "menghapus",
};

// Aksi yang namanya khusus (bukan sekadar tambah/ubah/hapus)
const KHUSUS: { re: RegExp; aksi: string; kategori: KategoriLog; entitas: string }[] = [
  { re: /^\/api\/admin\/(siswa|guru|kelas)\/import\/preview/, aksi: "Pratinjau import $1 dari Excel", kategori: "data", entitas: "import" },
  { re: /^\/api\/admin\/(siswa|guru|kelas)\/import/, aksi: "Mengimpor data $1 dari Excel", kategori: "data", entitas: "import" },
  { re: /^\/api\/siswa\/tugas\/[^/]+\/submit/, aksi: "Mengumpulkan tugas", kategori: "data", entitas: "tugas" },
  { re: /^\/api\/siswa\/ujian\/[^/]+\/mulai/, aksi: "Memulai ujian", kategori: "data", entitas: "ujian" },
  { re: /^\/api\/siswa\/ujian\/[^/]+\/jawab/, aksi: "Menyimpan jawaban ujian", kategori: "data", entitas: "ujian" },
  { re: /^\/api\/siswa\/ujian\/[^/]+\/selesai/, aksi: "Menyelesaikan ujian", kategori: "data", entitas: "ujian" },
  { re: /^\/api\/guru\/ujian\/[^/]+\/import/, aksi: "Mengimpor soal ujian dari Excel", kategori: "data", entitas: "soal ujian" },
  { re: /^\/api\/guru\/ujian\/[^/]+\/koreksi/, aksi: "Menilai essay ujian siswa", kategori: "data", entitas: "penilaian" },
  { re: /^\/api\/guru\/tampil-nilai/, aksi: "Mengubah tampilan nilai ke siswa", kategori: "data", entitas: "penilaian" },
  { re: /^\/api\/guru\/submissions/, aksi: "Menilai tugas siswa", kategori: "data", entitas: "penilaian" },
  { re: /^\/api\/upload/, aksi: "Mengunggah berkas", kategori: "data", entitas: "berkas" },
  { re: /^\/api\/petugas\/laporan/, aksi: "Membuat laporan", kategori: "laporan", entitas: "laporan" },
  { re: /^\/api\/akun\/password/, aksi: "Mengganti password sendiri", kategori: "akun", entitas: "password" },
];

const ENTITAS: [RegExp, string, KategoriLog][] = [
  [/^\/api\/admin\/admin/, "admin", "akun"],
  [/^\/api\/admin\/guru/, "guru", "akun"],
  [/^\/api\/admin\/siswa/, "siswa", "akun"],
  [/^\/api\/admin\/petugas/, "petugas", "akun"],
  [/^\/api\/admin\/kelas/, "kelas", "data"],
  [/^\/api\/admin\/(riwayat|notifikasi)/, "riwayat aktivitas", "akses"],
  [/^\/api\/guru\/materi/, "materi", "data"],
  [/^\/api\/guru\/tugas/, "tugas", "data"],
  [/^\/api\/guru\/ujian\/[^/]+\/soal/, "soal ujian", "data"],
  [/^\/api\/guru\/soal/, "soal ujian", "data"],
  [/^\/api\/guru\/ujian/, "ujian", "data"],
  [/^\/api\/guru\/proyek/, "proyek", "data"],
  [/^\/api\/guru\/siswa/, "data siswa", "data"],
  [/^\/api\/guru\//, "data guru", "data"],
  [/^\/api\/siswa\//, "data siswa", "data"],
  [/^\/api\/petugas\//, "data petugas", "data"],
  [/^\/api\/admin\//, "data admin", "data"],
];

function cariAksi(method: string, pathname: string) {
  for (const k of KHUSUS) {
    const m = pathname.match(k.re);
    if (m) {
      const aksi = k.aksi.replace("$1", m[1] || "");
      return { aksi, kategori: k.kategori, entitas: k.entitas };
    }
  }
  const [, nama, kategori] = ENTITAS.find(([re]) => re.test(pathname)) || [
    null,
    "data",
    "data" as KategoriLog,
  ];
  const kerja = KATA_KERJA[method] || "mengakses";
  return {
    aksi: `${kerja.charAt(0).toUpperCase()}${kerja.slice(1)} ${nama}`,
    kategori: kategori as KategoriLog,
    entitas: String(nama),
  };
}

const huruf = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/**
 * Bungkus handler API agar aktivitasnya tercatat:
 * - perubahan data yang berhasil (tambah/ubah/hapus),
 * - akses yang DITOLAK (login tapi tidak punya izin) -> level bahaya,
 * - percobaan mengubah data tanpa login -> level peringatan.
 * Isi password tidak pernah dicatat.
 */
export function auditable<A extends any[]>(
  handler: (...args: A) => Promise<Response>
): (...args: A) => Promise<Response> {
  return async (...args: A) => {
    const req = args[0] as Request;
    const ctx = args[1] as { params?: Record<string, string> } | undefined;
    const method = (req?.method || "GET").toUpperCase();
    const mutasi = MUTASI.has(method);

    // Salin isi JSON sebelum handler membacanya (hanya untuk mengambil nama target & field)
    let body: any = null;
    if (mutasi && (req.headers.get("content-type") || "").includes("application/json")) {
      try {
        body = await req.clone().json();
      } catch {
        body = null;
      }
    }

    const res = await handler(...args);

    try {
      const status = res.status;
      const denied = status === 401 || status === 403;
      if (!denied && !mutasi) return res;
      if (!denied && status >= 400 && status < 500) return res; // validasi biasa, tidak dicatat

      const pathname = new URL(req.url).pathname;
      const info = cariAksi(method, pathname);
      const session = await getServerSession(authOptions);
      const klien = infoKlien(req.headers);

      const namaTarget =
        body?.name || body?.judul || body?.namaKelas || body?.username || "";
      const target = namaTarget
        ? String(namaTarget)
        : ctx?.params?.id
        ? `ID ${ctx.params.id}`
        : "";
      const detail =
        (method === "PUT" || method === "PATCH") && body && typeof body === "object"
          ? `Field dikirim: ${Object.keys(body).join(", ")}`
          : "";

      const dasar = {
        metode: method,
        path: pathname,
        entitas: info.entitas,
        target,
        detail,
        ...klien,
        ...(session
          ? {
              aktorId: session.user.id,
              aktorNama: session.user.name || session.user.username,
              aktorUsername: session.user.username,
              aktorRole: session.user.role,
              aktorJabatan: session.user.jabatan,
            }
          : { aktorNama: "Tidak login", aktorRole: "-" }),
      };

      if (denied) {
        if (session) {
          await catatLog({
            ...dasar,
            aksi: `Mencoba ${huruf(info.aksi)}`,
            kategori: "akses",
            level: "danger",
            status: "ditolak",
          });
        } else if (mutasi) {
          await catatLog({
            ...dasar,
            aksi: `Percobaan tanpa login: ${huruf(info.aksi)}`,
            kategori: "akses",
            level: "warning",
            status: "ditolak",
          });
        }
        return res;
      }

      if (status >= 200 && status < 400) {
        await catatLog({ ...dasar, aksi: info.aksi, kategori: info.kategori, level: "info", status: "berhasil" });
      } else if (status >= 500) {
        await catatLog({
          ...dasar,
          aksi: `Gagal: ${huruf(info.aksi)} (kesalahan sistem)`,
          kategori: "sistem",
          level: "warning",
          status: "gagal",
        });
      }
    } catch (e) {
      console.error("[audit] gagal membungkus handler:", e);
    }

    return res;
  };
}
