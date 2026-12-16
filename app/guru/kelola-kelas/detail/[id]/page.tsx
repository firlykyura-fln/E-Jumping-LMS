"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface SiswaDetail {
  _id: string;
  name: string;
  username: string;
  email?: string;
  createdAt: string;
}

interface KelasDetail {
  namaKelas: string;
}

export default function DetailSiswaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [siswa, setSiswa] = useState<SiswaDetail | null>(null);
  const [kelas, setKelas] = useState<KelasDetail | null>(null);
  const [isWali, setIsWali] = useState(false);

  useEffect(() => {
    fetch(`/api/guru/siswa/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setSiswa(data.siswa);
        setKelas(data.kelas);
        setIsWali(!!data.isWali);
      });
  }, [id]);

  if (!siswa) {
    return (
      <div>
        <Topbar title="Detail Siswa" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title="Detail Siswa" />
      <div className="p-8">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => router.push("/guru/kelola-kelas")}
            className="lms-back"
          >
            &larr; Kembali ke Daftar Siswa
          </button>
          {isWali && (
            <button
              onClick={() => router.push(`/guru/kelola-kelas/edit/${id}`)}
              className="btn-accent"
            >
              Edit Siswa
            </button>
          )}
        </div>

        <div className="lms-card p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-accent text-black flex items-center justify-center font-bold text-xl">
              {siswa.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-accent font-bold text-lg">{siswa.name}</p>
              <p className="text-gray-500 text-xs">
                NIS {siswa.username} &middot; {kelas?.namaKelas}
              </p>
            </div>
            <span className="ml-auto bg-accent text-black text-[10px] font-bold uppercase px-3 py-1 rounded-sm">
              Aktif
            </span>
          </div>

          <p className="lms-panel-title mb-3">Informasi Siswa</p>
          <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
            <div>
              <p className="text-[10px] uppercase text-gray-500">Nama Lengkap</p>
              <p className="text-gray-200">{siswa.name}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-gray-500">Nomor Induk (NIS)</p>
              <p className="text-gray-200">{siswa.username}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-gray-500">Kelas</p>
              <p className="text-gray-200">{kelas?.namaKelas}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-gray-500">Status</p>
              <p className="text-gray-200">Aktif</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-gray-500">Email</p>
              <p className="text-gray-200">{siswa.email || "-"}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase text-gray-500">Terdaftar Sejak</p>
              <p className="text-gray-200">
                {new Date(siswa.createdAt).toLocaleDateString("id-ID")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
