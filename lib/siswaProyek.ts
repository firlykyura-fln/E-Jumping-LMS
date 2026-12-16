/** Label status proyek yang ditampilkan ke siswa. */
export function statusProyekSiswa(p: any): "Baru" | "Dalam Proses" | "Menunggu Review" | "Selesai" {
  if (p.status === "Selesai") return "Selesai";
  if (p.status === "Menunggu Review") return "Menunggu Review";
  const umurHari = (Date.now() - new Date(p.createdAt).getTime()) / (24 * 3600 * 1000);
  const adaProgress = (p.tim || []).some((t: any) => t.statusKirim === "Sudah Kirim");
  return umurHari < 7 && !adaProgress ? "Baru" : "Dalam Proses";
}
