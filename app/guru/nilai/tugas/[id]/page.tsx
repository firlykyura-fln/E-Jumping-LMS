"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface SiswaBaris {
  siswaId: string;
  nama: string;
  submissionId: string | null;
  submittedAt: string | null;
  nilai: number | null;
  status: string;
}

interface TugasData {
  judul: string;
  kelas: { namaKelas: string } | null;
}

function fmtDate(d?: string | null) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID");
}

export default function TugasRekapPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [tugas, setTugas] = useState<TugasData | null>(null);
  const [siswaList, setSiswaList] = useState<SiswaBaris[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/guru/tugas/${id}/submissions`)
      .then((res) => res.json())
      .then((data) => {
        setTugas(data.tugas);
        setSiswaList(data.siswaList);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const total = siswaList.length;
  const sudahKumpul = siswaList.filter((s) => s.status === "Terkumpul").length;
  const belumKumpul = total - sudahKumpul;
  const nilaiValid = siswaList.map((s) => s.nilai).filter((n): n is number => typeof n === "number");
  const rataRata =
    nilaiValid.length > 0
      ? Math.round((nilaiValid.reduce((a, b) => a + b, 0) / nilaiValid.length) * 10) / 10
      : 0;

  return (
    <div>
      <Topbar title={`Pilih Siswa - ${tugas?.judul ?? ""}`} />
      <div className="p-8 space-y-5">
        <button
          onClick={() => router.push("/guru/nilai")}
          className="lms-back"
        >
          &larr; Kembali ke Guru Nilai
        </button>

        <div className="grid grid-cols-3 gap-6">
          <div className="lms-card p-5">
            <p className="text-2xl font-extrabold text-accent">{total}</p>
            <p className="text-[10px] uppercase text-gray-500">Total Siswa</p>
          </div>
          <div className="lms-card p-5">
            <p className="text-2xl font-extrabold text-accent">{sudahKumpul}</p>
            <p className="text-[10px] uppercase text-gray-500">Sudah Mengumpulkan</p>
          </div>
          <div className="lms-card p-5">
            <p className="text-2xl font-extrabold text-danger">{belumKumpul}</p>
            <p className="text-[10px] uppercase text-gray-500">Belum Mengumpulkan</p>
          </div>
        </div>

        <div className="lms-card p-7">
          <div className="flex items-center justify-between mb-4">
            <p className="lms-panel-title">Daftar Siswa Siap Dinilai</p>
            <span className="text-[10px] text-gray-500 uppercase">
              Rata-rata Nilai: {rataRata || "-"}
            </span>
          </div>

          <table className="lms-table">
            <thead>
              <tr>
                <th>Nama Siswa</th>
                <th>Status</th>
                <th>Nilai</th>
                <th>Tanggal Submit</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5}>Memuat data...</td>
                </tr>
              )}
              {!loading && siswaList.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada siswa di kelas ini.</td>
                </tr>
              )}
              {siswaList.map((s) => (
                <tr key={s.siswaId}>
                  <td className="text-ink font-semibold">{s.nama}</td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${
                        s.status === "Terkumpul"
                          ? "bg-accent text-black"
                          : "bg-danger text-white"
                      }`}
                    >
                      {s.status === "Terkumpul" ? "Terkumpul" : "Belum Kumpul"}
                    </span>
                  </td>
                  <td>{s.nilai ?? "-"}</td>
                  <td>{fmtDate(s.submittedAt)}</td>
                  <td className="text-right">
                    <button
                      disabled={!s.submissionId}
                      onClick={() =>
                        router.push(`/guru/nilai/grading/${s.submissionId}`)
                      }
                      className="btn-accent-solid-sm disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Nilai Sekarang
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
