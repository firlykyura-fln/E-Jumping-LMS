"use client";

export const HARI_LABEL = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

export interface JadwalRow {
  _id: string;
  hari: number;
  jamMulai: string;
  jamSelesai: string;
  ruang?: string;
  mapel: { _id: string; nama: string } | null;
  guru: { _id: string; name: string } | null;
  kelas: { _id: string; namaKelas: string } | null;
}

/** Tampilan jadwal mingguan Senin–Jumat. Tombol Edit/Hapus hanya muncul bila handlernya diberikan. */
export default function JadwalGrid({
  items,
  showKelas = false,
  showGuru = true,
  emptyText = "Belum ada jadwal.",
  onEdit,
  onDelete,
}: {
  items: JadwalRow[];
  showKelas?: boolean;
  showGuru?: boolean;
  emptyText?: string;
  onEdit?: (j: JadwalRow) => void;
  onDelete?: (j: JadwalRow) => void;
}) {
  const perHari = HARI_LABEL.map((_, i) =>
    items
      .filter((j) => j.hari === i + 1)
      .sort((a, b) => a.jamMulai.localeCompare(b.jamMulai))
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
      {HARI_LABEL.map((hari, i) => (
        <div key={hari} className="lms-card p-3 min-h-[140px]">
          <p className="text-[11px] uppercase tracking-wider text-accent font-bold mb-3 border-b border-border1 pb-2">
            {hari}
          </p>
          {perHari[i].length === 0 && (
            <p className="text-[11px] text-gray-500">{emptyText}</p>
          )}
          <div className="space-y-2">
            {perHari[i].map((j) => (
              <div
                key={j._id}
                className="bg-panel2 border border-border1 border-l-2 border-l-accent rounded-sm p-2"
              >
                <p className="text-[10px] text-gray-400 font-mono">
                  {j.jamMulai} – {j.jamSelesai}
                </p>
                <p className="text-ink text-sm font-semibold leading-tight">
                  {j.mapel?.nama ?? "-"}
                </p>
                {showKelas && (
                  <p className="text-[11px] text-gray-300">{j.kelas?.namaKelas ?? "-"}</p>
                )}
                {showGuru && (
                  <p className="text-[11px] text-gray-400">{j.guru?.name ?? "-"}</p>
                )}
                {j.ruang ? (
                  <p className="text-[10px] text-gray-500">Ruang {j.ruang}</p>
                ) : null}
                {(onEdit || onDelete) && (
                  <div className="flex gap-2 mt-2">
                    {onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(j)}
                        className="text-[10px] uppercase font-bold text-accent hover:underline"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(j)}
                        className="text-[10px] uppercase font-bold text-danger hover:underline"
                      >
                        Hapus
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
