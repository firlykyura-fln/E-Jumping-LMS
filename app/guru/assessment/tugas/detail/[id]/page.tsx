"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import FileLink from "@/components/FileLink";

interface SiswaBaris {
  siswaId: string;
  nama: string;
  submissionId: string | null;
  submittedAt: string | null;
  fileUrl: string | null;
  nilai: number | null;
  status: string;
}

interface TugasData {
  judul: string;
  deskripsi?: string;
  deadline?: string;
  fileUrl?: string;
  kelas: { namaKelas: string } | null;
}

function fmtDate(d?: string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID");
}

export default function DetailTugasPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [tugas, setTugas] = useState<TugasData | null>(null);
  const [siswaList, setSiswaList] = useState<SiswaBaris[]>([]);

  useEffect(() => {
    fetch(`/api/guru/tugas/${id}/submissions`)
      .then((res) => res.json())
      .then((data) => {
        setTugas(data.tugas);
        setSiswaList(data.siswaList);
      });
  }, [id]);

  if (!tugas) {
    return (
      <div>
        <Topbar title="Detail Tugas" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title={`Detail Tugas - ${tugas.judul}`} />
      <div className="p-8 space-y-5">
        <button
          onClick={() => router.push("/guru/assessment")}
          className="lms-back"
        >
          &larr; Kembali ke Assessment Portal
        </button>

        <div className="lms-card p-8">
          <p className="text-danger text-[10px] font-bold uppercase mb-2">
            Deadline: {fmtDate(tugas.deadline)}
          </p>
          <p className="text-accent font-bold text-lg mb-1">{tugas.judul}</p>
          <p className="text-gray-500 text-xs mb-3">{tugas.kelas?.namaKelas}</p>
          <p className="text-gray-300 text-sm">
            {tugas.deskripsi || "Belum ada deskripsi tugas."}
          </p>
          {tugas.fileUrl && (
            <p className="text-xs mt-4 text-gray-400">
              Lampiran tugas: <FileLink url={tugas.fileUrl} />
            </p>
          )}
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Pengumpulan Siswa</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Tanggal Submit</th>
                <th>File</th>
                <th>Status</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {siswaList.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada siswa di kelas ini.</td>
                </tr>
              )}
              {siswaList.map((s) => (
                <tr key={s.siswaId}>
                  <td className="text-ink font-semibold">{s.nama}</td>
                  <td>{fmtDate(s.submittedAt)}</td>
                  <td><FileLink url={s.fileUrl} /></td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${
                        s.status === "Terkumpul"
                          ? "bg-accent text-black"
                          : "bg-danger text-white"
                      }`}
                    >
                      {s.status}
                    </span>
                  </td>
                  <td className="text-right">
                    <button
                      disabled={!s.submissionId}
                      onClick={() =>
                        router.push(`/guru/nilai/grading/${s.submissionId}`)
                      }
                      className="btn-accent-solid-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {s.nilai != null ? "Lihat Nilai" : "Nilai Tugas"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
