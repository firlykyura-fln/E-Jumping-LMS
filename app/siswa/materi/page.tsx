"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { Panel, PanelTitle, Loading } from "@/components/siswa/ui";

interface Materi {
  _id: string;
  judul: string;
  mapel: string;
  kelas: string;
  konten: string;
  fileUrl: string;
  ext: string;
  sizeLabel: string;
}

export default function SiswaMateriPage() {
  const [data, setData] = useState<Materi[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [baca, setBaca] = useState<Materi | null>(null);

  useEffect(() => {
    fetch("/api/siswa/materi")
      .then((r) => r.json())
      .then((d) => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = data.filter((m) =>
    `${m.judul} ${m.mapel}`.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <Topbar title="Materi Pembelajaran" />
      <div className="p-8 space-y-7">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search);
          }}
          className="lms-card flex items-center gap-3 px-4 py-2.5"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-accent shrink-0">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setQuery(e.target.value);
            }}
            placeholder="Cari materi pembelajaran..."
            className="flex-1 bg-transparent outline-none text-xs text-gray-200 placeholder-gray-500"
          />
          <button type="submit" className="btn-accent-solid-sm">
            Cari
          </button>
        </form>

        <Panel>
          <PanelTitle>Materi Saya</PanelTitle>
          {loading ? (
            <Loading />
          ) : (
            <table className="lms-table">
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Nama Materi</th>
                  <th>Kelas</th>
                  <th>File</th>
                  <th className="text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-gray-500">
                      Belum ada materi.
                    </td>
                  </tr>
                )}
                {filtered.map((m, i) => (
                  <tr key={m._id}>
                    <td className="text-xs">{i + 1}</td>
                    <td className="text-ink text-xs font-semibold">
                      {m.judul}
                      <span className="block text-[10px] text-gray-500 font-normal">{m.mapel}</span>
                    </td>
                    <td className="text-xs text-gray-500">{m.kelas}</td>
                    <td className="text-xs text-accent font-semibold">
                      {m.fileUrl ? `${m.ext} (${m.sizeLabel})` : "TEKS"}
                    </td>
                    <td className="text-right">
                      {m.fileUrl ? (
                        <a
                          href={m.fileUrl}
                          download
                          className="inline-block bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wide px-4 py-1.5 rounded-sm transition-colors"
                        >
                          Download
                        </a>
                      ) : (
                        <button
                          onClick={() => setBaca(m)}
                          className="bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wide px-4 py-1.5 rounded-sm transition-colors"
                        >
                          Baca
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </Panel>
      </div>

      {baca && (
        <div
          className="fixed inset-0 bg-black/70 flex items-center justify-center p-6 z-50"
          onClick={() => setBaca(null)}
        >
          <div
            className="bg-panel border border-accent rounded-md p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <PanelTitle>{baca.judul}</PanelTitle>
            <p className="text-sm text-gray-300 whitespace-pre-wrap">{baca.konten}</p>
            <button onClick={() => setBaca(null)} className="btn-accent mt-5">
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
