"use client";

import { usePathname } from "next/navigation";

/**
 * Halaman Ujian dan Kuis siswa memakai komponen yang sama.
 * Kuis dibuka dari /siswa/kuis/..., ujian dari /siswa/ujian/...
 */
export function useKategoriSiswa() {
  const pathname = usePathname() || "";
  const isKuis = pathname.startsWith("/siswa/kuis");
  return {
    isKuis,
    kategori: (isKuis ? "kuis" : "ujian") as "kuis" | "ujian",
    base: isKuis ? "/siswa/kuis" : "/siswa/ujian",
    label: isKuis ? "Kuis" : "Ujian",
  };
}
