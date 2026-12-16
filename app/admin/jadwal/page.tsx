"use client";

import { useEffect, useState, FormEvent, useCallback } from "react";
import Topbar from "@/components/Topbar";
import JadwalGrid, { JadwalRow, HARI_LABEL } from "@/components/JadwalGrid";

interface KelasOpt {
  _id: string;
  namaKelas: string;
}
interface GuruOpt {
  _id: string;
  name: string;
  mapel: { _id: string; nama: string }[];
  jumlahKelas: number;
  maxKelas: number;
}

type Mode = "kelas" | "guru";

export default function AdminJadwalPage() {
  const [kelasList, setKelasList] = useState<KelasOpt[]>([]);
  const [guruList, setGuruList] = useState<GuruOpt[]>([]);
  const [items, setItems] = useState<JadwalRow[]>([]);
  const [loading, setLoading] = useState(false);

  // filter tampilan
  const [mode, setMode] = useState<Mode>("kelas");
  const [filterId, setFilterId] = useState("");

  // form
  const [editId, setEditId] = useState<string | null>(null);
  const [kelas, setKelas] = useState("");
  const [guru, setGuru] = useState("");
  const [subject, setSubject] = useState("");
  const [hari, setHari] = useState(1);
  const [jamMulai, setJamMulai] = useState("07:00");
  const [jamSelesai, setJamSelesai] = useState("08:30");
  const [ruang, setRuang] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

  useEffect(() => {
    fetch("/api/admin/kelas")
      .then((r) => r.json())
      .then((d) => setKelasList(arr<KelasOpt>(d)))
      .catch(() => setKelasList([]));
    fetch("/api/admin/guru")
      .then((r) => r.json())
      .then((d) => setGuruList(arr<GuruOpt>(d)))
      .catch(() => setGuruList([]));
  }, []);

  const loadJadwal = useCallback(async () => {
    if (!filterId) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/jadwal?${mode}=${filterId}`);
      setItems(arr<JadwalRow>(await res.json()));
    } catch {
      setItems([]);
    }
    setLoading(false);
  }, [mode, filterId]);

  useEffect(() => {
    loadJadwal();
  }, [loadJadwal]);

  const guruDipilih = guruList.find((g) => g._id === guru);

  function resetForm() {
    setEditId(null);
    setSubject("");
    setRuang("");
    setError("");
  }

  function pilihFilter(id: string) {
    setFilterId(id);
    resetForm();
    // Isi form otomatis sesuai yang sedang dilihat supaya tidak perlu memilih dua kali
    if (mode === "kelas") setKelas(id);
    else setGuru(id);
  }

  function ganti(m: Mode) {
    setMode(m);
    setFilterId("");
    setItems([]);
  }

  function mulaiEdit(j: JadwalRow) {
    setEditId(j._id);
    setKelas(j.kelas?._id || "");
    setGuru(j.guru?._id || "");
    setSubject(j.mapel?._id || "");
    setHari(j.hari);
    setJamMulai(j.jamMulai);
    setJamSelesai(j.jamSelesai);
    setRuang(j.ruang || "");
    setError("");
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSaving(true);
    const res = await fetch(editId ? `/api/admin/jadwal/${editId}` : "/api/admin/jadwal", {
      method: editId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kelas, guru, subject, hari, jamMulai, jamSelesai, ruang }),
    });
    setSaving(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.message || "Gagal menyimpan jadwal");
      return;
    }
    resetForm();
    loadJadwal();
    // jumlah kelas guru bisa berubah (guru otomatis jadi pengajar kelas)
    fetch("/api/admin/guru")
      .then((r) => r.json())
      .then((d) => setGuruList(arr<GuruOpt>(d)))
      .catch(() => {});
  }

  async function handleDelete(j: JadwalRow) {
    if (!confirm(`Hapus jadwal ${j.mapel?.nama} (${j.jamMulai}–${j.jamSelesai})?`)) return;
    await fetch(`/api/admin/jadwal/${j._id}`, { method: "DELETE" });
    if (editId === j._id) resetForm();
    loadJadwal();
  }

  return (
    <div>
      <Topbar title="Jadwal Mengajar" />
      <div className="p-8 space-y-6">
        <div className="lms-card p-6 max-w-3xl">
          <p className="lms-panel-title mb-5">
            {editId ? "Ubah Jadwal" : "Tambah Jadwal"}
          </p>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <label className="lms-label">Kelas</label>
              <select required value={kelas} onChange={(e) => setKelas(e.target.value)} className="lms-select">
                <option value="">Pilih Kelas</option>
                {kelasList.map((k) => (
                  <option key={k._id} value={k._id}>
                    {k.namaKelas}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lms-label">Guru</label>
              <select
                required
                value={guru}
                onChange={(e) => {
                  setGuru(e.target.value);
                  setSubject("");
                }}
                className="lms-select"
              >
                <option value="">Pilih Guru</option>
                {guruList.map((g) => (
                  <option key={g._id} value={g._id}>
                    {g.name} ({g.jumlahKelas}/{g.maxKelas} kelas)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lms-label">Mata Pelajaran</label>
              <select
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                disabled={!guru}
                className="lms-select"
              >
                <option value="">{guru ? "Pilih Mapel" : "Pilih guru dulu"}</option>
                {(guruDipilih?.mapel || []).map((m) => (
                  <option key={m._id} value={m._id}>
                    {m.nama}
                  </option>
                ))}
              </select>
              {guruDipilih && guruDipilih.mapel.length === 0 && (
                <p className="text-[10px] text-danger mt-1">
                  Guru ini belum punya mapel. Atur dulu di Kelola Guru.
                </p>
              )}
            </div>
            <div>
              <label className="lms-label">Hari</label>
              <select value={hari} onChange={(e) => setHari(Number(e.target.value))} className="lms-select">
                {HARI_LABEL.map((h, i) => (
                  <option key={h} value={i + 1}>
                    {h}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="lms-label">Jam Mulai</label>
              <input type="time" required value={jamMulai} onChange={(e) => setJamMulai(e.target.value)} className="lms-input" />
            </div>
            <div>
              <label className="lms-label">Jam Selesai</label>
              <input type="time" required value={jamSelesai} onChange={(e) => setJamSelesai(e.target.value)} className="lms-input" />
            </div>
            <div>
              <label className="lms-label">Ruang (opsional)</label>
              <input value={ruang} onChange={(e) => setRuang(e.target.value)} placeholder="Contoh: R.12" className="lms-input" />
            </div>
            <div className="md:col-span-2">
              {error && <p className="text-danger text-xs mb-3">{error}</p>}
              <div className="flex gap-3">
                {editId && (
                  <button type="button" onClick={resetForm} className="btn-outline-danger">
                    Batal
                  </button>
                )}
                <button type="submit" disabled={saving} className="btn-accent">
                  {saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Tambah Jadwal"}
                </button>
              </div>
            </div>
          </form>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <div className="flex border border-border1 rounded-sm overflow-hidden">
              {(["kelas", "guru"] as Mode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => ganti(m)}
                  className={`px-4 py-2 text-xs font-bold uppercase ${
                    mode === m ? "bg-accent text-black" : "bg-panel2 text-gray-300 hover:text-accent"
                  }`}
                >
                  Per {m === "kelas" ? "Kelas" : "Guru"}
                </button>
              ))}
            </div>
            <select value={filterId} onChange={(e) => pilihFilter(e.target.value)} className="lms-select max-w-xs">
              <option value="">{mode === "kelas" ? "Pilih kelas untuk dilihat" : "Pilih guru untuk dilihat"}</option>
              {mode === "kelas"
                ? kelasList.map((k) => (
                    <option key={k._id} value={k._id}>
                      {k.namaKelas}
                    </option>
                  ))
                : guruList.map((g) => (
                    <option key={g._id} value={g._id}>
                      {g.name}
                    </option>
                  ))}
            </select>
          </div>

          {!filterId ? (
            <p className="text-sm text-gray-500">Pilih {mode === "kelas" ? "kelas" : "guru"} untuk melihat jadwalnya.</p>
          ) : loading ? (
            <p className="text-sm text-gray-500">Memuat jadwal...</p>
          ) : (
            <JadwalGrid
              items={items}
              showKelas={mode === "guru"}
              showGuru={mode === "kelas"}
              onEdit={mulaiEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>
    </div>
  );
}
