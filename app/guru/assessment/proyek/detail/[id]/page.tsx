"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

interface TimProyek {
  namaTim: string;
  anggota: string[];
  statusKirim: string;
  nilai: number | null;
}

interface ProyekDetail {
  judul: string;
  deskripsi?: string;
  bidangProyek?: string;
  deadline?: string;
  status: string;
  kelas: { namaKelas: string } | null;
  tim: TimProyek[];
}

function fmtDate(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID");
}

export default function DetailProyekPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [proyek, setProyek] = useState<ProyekDetail | null>(null);
  const [namaTimBaru, setNamaTimBaru] = useState("");
  const [anggotaBaru, setAnggotaBaru] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadData() {
    const res = await fetch(`/api/guru/proyek/${id}`);
    setProyek(await res.json());
  }

  useEffect(() => {
    loadData();
  }, [id]);

  async function simpanTim(timBaru: TimProyek[]) {
    setSaving(true);
    await fetch(`/api/guru/proyek/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tim: timBaru }),
    });
    await loadData();
    setSaving(false);
  }

  async function handleTambahTim(e: FormEvent) {
    e.preventDefault();
    if (!proyek || !namaTimBaru) return;

    const timBaru: TimProyek[] = [
      ...proyek.tim,
      {
        namaTim: namaTimBaru,
        anggota: anggotaBaru.split(",").map((a) => a.trim()).filter(Boolean),
        statusKirim: "Belum Kirim",
        nilai: null,
      },
    ];

    await simpanTim(timBaru);
    setNamaTimBaru("");
    setAnggotaBaru("");
  }

  async function handleUbahNilai(index: number, nilai: string) {
    if (!proyek) return;
    const timBaru = proyek.tim.map((t, i) =>
      i === index ? { ...t, nilai: nilai === "" ? null : Number(nilai) } : t
    );
    setProyek({ ...proyek, tim: timBaru });
  }

  async function handleSimpanNilaiTim(index: number) {
    if (!proyek) return;
    await simpanTim(proyek.tim);
  }

  if (!proyek) {
    return (
      <div>
        <Topbar title="Detail Proyek" />
        <div className="p-8 text-gray-500">Memuat data...</div>
      </div>
    );
  }

  return (
    <div>
      <Topbar title={`Detail Proyek - ${proyek.judul}`} />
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
              <p className="lms-panel-title mb-2">Metadata Proyek</p>
              <p className="text-accent font-bold text-lg">{proyek.judul}</p>
              <p className="text-gray-500 text-xs mt-1">
                {proyek.kelas?.namaKelas} &middot; Deadline {fmtDate(proyek.deadline)}
              </p>
            </div>
            <span className="bg-accent text-black text-[10px] font-bold uppercase px-3 py-1 rounded-sm">
              {proyek.status}
            </span>
          </div>
          <p className="text-gray-300 text-sm">
            {proyek.deskripsi || "Belum ada deskripsi proyek."}
          </p>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Daftar Tim Mahasiswa / Siswa</p>
          <table className="lms-table">
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Tim</th>
                <th>Anggota Tim</th>
                <th>Status Kirim</th>
                <th>Nilai Kelompok</th>
              </tr>
            </thead>
            <tbody>
              {proyek.tim.length === 0 && (
                <tr>
                  <td colSpan={5}>Belum ada tim yang terdaftar.</td>
                </tr>
              )}
              {proyek.tim.map((t, i) => (
                <tr key={i}>
                  <td>{`TIM-${String.fromCharCode(65 + i)}`}</td>
                  <td className="text-ink font-semibold">{t.namaTim}</td>
                  <td>{t.anggota.join(", ") || "-"}</td>
                  <td>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${
                        t.statusKirim === "Sudah Kirim"
                          ? "bg-accent text-black"
                          : "bg-danger text-white"
                      }`}
                    >
                      {t.statusKirim}
                    </span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={t.nilai ?? ""}
                        onChange={(e) => handleUbahNilai(i, e.target.value)}
                        placeholder="-"
                        className="lms-input w-20 py-1"
                      />
                      <button
                        onClick={() => handleSimpanNilaiTim(i)}
                        disabled={saving}
                        className="btn-accent-solid-sm"
                      >
                        Simpan
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lms-card p-7">
          <p className="lms-panel-title mb-6">Tambah Tim Baru</p>
          <form onSubmit={handleTambahTim} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="md:col-span-1">
              <label className="lms-label">Nama Tim</label>
              <input
                required
                value={namaTimBaru}
                onChange={(e) => setNamaTimBaru(e.target.value)}
                placeholder="Contoh: Alpha Voltage"
                className="lms-input"
              />
            </div>
            <div className="md:col-span-1">
              <label className="lms-label">Anggota (pisahkan koma)</label>
              <input
                value={anggotaBaru}
                onChange={(e) => setAnggotaBaru(e.target.value)}
                placeholder="Budi, Rani, Andi"
                className="lms-input"
              />
            </div>
            <button type="submit" disabled={saving} className="btn-accent h-fit">
              {saving ? "Menyimpan..." : "+ Tambah Tim"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
