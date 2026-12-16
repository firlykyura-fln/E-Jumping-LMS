"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

type Tab = "materi" | "tugas" | "proyek" | "kuis";

interface MateriItem {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  fileUrl?: string;
}

interface TugasItem {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  deadline?: string;
}

interface KuisItem {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  tanggalMulai?: string;
  durasiMenit?: number;
  status: string;
}

interface ProyekItem {
  _id: string;
  judul: string;
  kelas: { namaKelas: string } | null;
  deadline?: string;
  status: string;
}

function fmtDate(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("id-ID");
}

function fmtDateTime(d?: string) {
  if (!d) return "-";
  return new Date(d).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
}

function statusBadge(status: string) {
  if (status === "Aktif") return "bg-accent text-black";
  if (status === "Draft") return "bg-panel2 text-gray-300 border border-border1";
  if (status === "Selesai") return "bg-accent text-black";
  if (status === "Menunggu Review") return "bg-panel2 text-gray-300 border border-border1";
  return "bg-accent text-black";
}

export default function AssessmentPortalPage() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("materi");
  const [search, setSearch] = useState("");

  const [materiList, setMateriList] = useState<MateriItem[]>([]);
  const [tugasList, setTugasList] = useState<TugasItem[]>([]);
  const [proyekList, setProyekList] = useState<ProyekItem[]>([]);
  const [kuisList, setKuisList] = useState<KuisItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadAll() {
    setLoading(true);
    const [m, t, p, k] = await Promise.all([
      fetch("/api/guru/materi").then((r) => r.json()),
      fetch("/api/guru/tugas").then((r) => r.json()),
      fetch("/api/guru/proyek").then((r) => r.json()),
      fetch("/api/guru/ujian?kategori=kuis").then((r) => r.json()),
    ]);
    setMateriList(m);
    setTugasList(t);
    setProyekList(p);
    setKuisList(Array.isArray(k) ? k : []);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
    // kembali dari halaman Kuis membuka tab Kuis (?tab=kuis)
    try {
      const t = new URLSearchParams(window.location.search).get("tab");
      if (t === "materi" || t === "tugas" || t === "proyek" || t === "kuis") setTab(t);
    } catch {}
  }, []);

  async function handleDeleteMateri(id: string) {
    if (!confirm("Yakin ingin menghapus materi ini?")) return;
    await fetch(`/api/guru/materi/${id}`, { method: "DELETE" });
    loadAll();
  }

  async function handleDeleteTugas(id: string) {
    if (!confirm("Yakin ingin menghapus tugas ini?")) return;
    await fetch(`/api/guru/tugas/${id}`, { method: "DELETE" });
    loadAll();
  }

  async function handleDeleteProyek(id: string) {
    if (!confirm("Yakin ingin menghapus proyek ini?")) return;
    await fetch(`/api/guru/proyek/${id}`, { method: "DELETE" });
    loadAll();
  }

  async function handleDeleteKuis(id: string) {
    if (!confirm("Yakin ingin menghapus kuis ini beserta soal dan hasil pengerjaan siswa?")) return;
    await fetch(`/api/guru/ujian/${id}`, { method: "DELETE" });
    loadAll();
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "materi", label: "Materi" },
    { key: "tugas", label: "Tugas" },
    { key: "proyek", label: "Proyek" },
    { key: "kuis", label: "Kuis" },
  ];

  function handleBuat() {
    if (tab === "materi") router.push("/guru/assessment/materi/buat");
    if (tab === "tugas") router.push("/guru/assessment/tugas/buat");
    if (tab === "proyek") router.push("/guru/assessment/proyek/buat");
    if (tab === "kuis") router.push("/guru/assessment/kuis/buat");
  }

  const filteredMateri = materiList.filter((m) =>
    m.judul.toLowerCase().includes(search.toLowerCase())
  );
  const filteredTugas = tugasList.filter((t) =>
    t.judul.toLowerCase().includes(search.toLowerCase())
  );
  const filteredProyek = proyekList.filter((p) =>
    p.judul.toLowerCase().includes(search.toLowerCase())
  );
  const filteredKuis = kuisList.filter((k) =>
    k.judul.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Assessment Portal" />
      <div className="p-8">
        <div className="flex items-center gap-4 mb-4">
          <input
            type="text"
            placeholder="Cari data assessment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 lms-input bg-panel2 px-3 border border-border1 rounded-sm"
          />
          <button onClick={handleBuat} className="btn-accent whitespace-nowrap">
            + Buat Assessment
          </button>
        </div>

        <div className="flex gap-2 mb-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-5 py-2 text-xs font-bold uppercase rounded-sm ${
                tab === t.key
                  ? "bg-accent text-black"
                  : "bg-panel2 text-gray-400 border border-border1"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === "materi" && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-6">Tabel Assessment: Materi</p>
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Judul Materi</th>
                  <th>Kelas</th>
                  <th>File</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={5}>Memuat data...</td>
                  </tr>
                )}
                {!loading && filteredMateri.length === 0 && (
                  <tr>
                    <td colSpan={5}>Belum ada materi.</td>
                  </tr>
                )}
                {filteredMateri.map((m, i) => (
                  <tr key={m._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">{m.judul}</td>
                    <td>{m.kelas?.namaKelas || "-"}</td>
                    <td>{m.fileUrl ? "Ada" : "-"}</td>
                    <td className="text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/materi/detail/${m._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        View Detail
                      </button>
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/materi/edit/${m._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteMateri(m._id)}
                        className="btn-danger-solid"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "tugas" && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-6">Tabel Assessment: Tugas</p>
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Judul Tugas</th>
                  <th>Kelas</th>
                  <th>Deadline</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={5}>Memuat data...</td>
                  </tr>
                )}
                {!loading && filteredTugas.length === 0 && (
                  <tr>
                    <td colSpan={5}>Belum ada tugas.</td>
                  </tr>
                )}
                {filteredTugas.map((t, i) => (
                  <tr key={t._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">{t.judul}</td>
                    <td>{t.kelas?.namaKelas || "-"}</td>
                    <td>{fmtDate(t.deadline)}</td>
                    <td className="text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/tugas/detail/${t._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        View Detail
                      </button>
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/tugas/edit/${t._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteTugas(t._id)}
                        className="btn-danger-solid"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "proyek" && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-6">Tabel Assessment: Proyek</p>
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Judul Proyek</th>
                  <th>Kelas</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={6}>Memuat data...</td>
                  </tr>
                )}
                {!loading && filteredProyek.length === 0 && (
                  <tr>
                    <td colSpan={6}>Belum ada proyek.</td>
                  </tr>
                )}
                {filteredProyek.map((p, i) => (
                  <tr key={p._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">{p.judul}</td>
                    <td>{p.kelas?.namaKelas || "-"}</td>
                    <td>{fmtDate(p.deadline)}</td>
                    <td>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${statusBadge(
                          p.status
                        )}`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/proyek/detail/${p._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        View Detail
                      </button>
                      <button
                        onClick={() =>
                          router.push(`/guru/assessment/proyek/edit/${p._id}`)
                        }
                        className="btn-accent-solid-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteProyek(p._id)}
                        className="btn-danger-solid"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "kuis" && (
          <div className="lms-card p-7">
            <p className="lms-panel-title mb-6">Tabel Assessment: Kuis</p>
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-10">No</th>
                  <th>Judul Kuis</th>
                  <th>Kelas</th>
                  <th>Mulai</th>
                  <th>Durasi</th>
                  <th>Status</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr>
                    <td colSpan={7}>Memuat data...</td>
                  </tr>
                )}
                {!loading && filteredKuis.length === 0 && (
                  <tr>
                    <td colSpan={7}>Belum ada kuis.</td>
                  </tr>
                )}
                {filteredKuis.map((k, i) => (
                  <tr key={k._id}>
                    <td>{i + 1}</td>
                    <td className="text-ink font-semibold">{k.judul}</td>
                    <td>{k.kelas?.namaKelas || "-"}</td>
                    <td>{fmtDateTime(k.tanggalMulai)}</td>
                    <td>{k.durasiMenit} Mnt</td>
                    <td>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-1 rounded-sm ${statusBadge(
                          k.status
                        )}`}
                      >
                        {k.status}
                      </span>
                    </td>
                    <td className="text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => router.push(`/guru/assessment/kuis/edit/${k._id}`)}
                        className="btn-accent-solid-sm"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => router.push(`/guru/assessment/kuis/soal/${k._id}`)}
                        className="btn-accent-solid-sm"
                      >
                        Soal
                      </button>
                      <button
                        onClick={() => router.push(`/guru/assessment/kuis/koreksi/${k._id}`)}
                        className="btn-accent-solid-sm"
                      >
                        Koreksi
                      </button>
                      <button
                        onClick={() => handleDeleteKuis(k._id)}
                        className="btn-danger-solid"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
