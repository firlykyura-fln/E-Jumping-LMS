"use client";

import { useEffect, useState } from "react";

export interface GuruOpsi {
  _id: string;
  name: string;
  jumlahKelas: number;
  maxKelas: number;
}

/**
 * Data pilihan untuk form kelas: daftar guru (dengan beban kelasnya) dan
 * guru mana yang sudah menjadi wali kelas lain (satu guru = satu wali kelas).
 */
export function useKelasOptions(kelasSaatIni?: string) {
  const [guruList, setGuruList] = useState<GuruOpsi[]>([]);
  const [waliTerpakai, setWaliTerpakai] = useState<Record<string, string>>({});
  const [gagal, setGagal] = useState("");

  useEffect(() => {
    let batal = false;
    Promise.all([
      fetch("/api/admin/guru").then((r) => r.json()),
      fetch("/api/admin/kelas").then((r) => r.json()),
    ])
      .then(([guru, kelas]) => {
        if (batal) return;
        if (!Array.isArray(guru) || !Array.isArray(kelas)) {
          setGagal("Gagal memuat data guru. Coba muat ulang halaman atau login ulang.");
          return;
        }
        setGuruList(guru);
        const peta: Record<string, string> = {};
        kelas.forEach((k: any) => {
          if (k.waliKelas?._id && k._id !== kelasSaatIni) peta[k.waliKelas._id] = k.namaKelas;
        });
        setWaliTerpakai(peta);
      })
      .catch(() => !batal && setGagal("Gagal memuat data guru. Periksa koneksi lalu coba lagi."));
    return () => {
      batal = true;
    };
  }, [kelasSaatIni]);

  return { guruList, waliTerpakai, gagal };
}
