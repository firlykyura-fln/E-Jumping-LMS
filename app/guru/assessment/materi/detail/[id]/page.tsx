"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileLink from "@/components/FileLink";

interface SiswaAkses {
  _id: string;
  name: string;
  createdAt: string;
}

interface MateriDetail {
  judul: string;
  konten?: string;
  fileUrl?: string;
  kelas: { namaKelas: string } | null;
  createdAt: string;
}

export default function DetailMateriPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [materi, setMateri] = useState<MateriDetail | null>(null);
  const [siswaList, setSiswaList] = useState<SiswaAkses[]>([]);

  useEffect(() => {
    fetch(`/api/guru/materi/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setMateri(data.materi);
        setSiswaList(data.siswaList);
      });
  }, [id]);

  if (!materi) {
    return (
      <div>
        <Topbar title="Detail Materi" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title={`Detail Materi - ${materi.judul}`} />
      <div className="p-8 space-y-5">
        <button
          onClick={() => router.push("/guru/assessment")}
          className="lms-back"
        >
          &larr; Kembali ke Assessment Portal
        </button>

        <div className="lms-card p-8">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="text-accent font-bold text-lg">{materi.judul}</p>
              <p className="text-gray-500 text-xs mt-1">
                {materi.kelas?.namaKelas} &middot;{" "}
                {new Date(materi.createdAt).toLocaleDateString("id-ID")}
              </p>
            </div>
            <button
              onClick={() => router.push(`/guru/assessment/materi/edit/${id}`)}
              className="btn-accent-solid-sm"
            >
              Edit Materi
            </button>
          </div>
          <p className="text-gray-300 text-sm">
            {materi.konten || "Belum ada deskripsi tambahan untuk materi ini."}
          </p>
          {materi.fileUrl && (
            <p className="text-xs mt-3 text-gray-400">
              File: <FileLink url={materi.fileUrl} />
            </p>
          )}
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">
            Statistik Akses Siswa ({materi.kelas?.namaKelas})
          </p>
          <table className="lms-table">
            <thead>
              <tr>
                <th className="w-10">No</th>
                <th>Nama Siswa</th>
                <th>Terdaftar di Kelas Sejak</th>
              </tr>
            </thead>
            <tbody>
              {siswaList.length === 0 && (
                <tr>
                  <td colSpan={3}>Belum ada siswa di kelas ini.</td>
                </tr>
              )}
              {siswaList.map((s, i) => (
                <tr key={s._id}>
                  <td>{i + 1}</td>
                  <td className="text-ink font-semibold">{s.name}</td>
                  <td>{new Date(s.createdAt).toLocaleDateString("id-ID")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
