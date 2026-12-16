"use client";

import { usePathname } from "next/navigation";

/**
 * Halaman Ujian dan Kuis memakai komponen yang sama.
 * Kuis dibuka dari /guru/assessment/kuis/..., ujian dari /guru/ujian/...
 */
export function useKategori() {
  const pathname = usePathname() || "";
  const isKuis = pathname.startsWith("/guru/assessment/kuis");
  return {
    isKuis,
    kategori: (isKuis ? "kuis" : "ujian") as "kuis" | "ujian",
    /** Awalan rute untuk Buat/Edit/Soal/Koreksi */
    base: isKuis ? "/guru/assessment/kuis" : "/guru/ujian",
    /** Halaman daftar tempat kembali setelah simpan/batal */
    listPath: isKuis ? "/guru/assessment?tab=kuis" : "/guru/ujian",
    label: isKuis ? "Kuis" : "Ujian",
  };
}
