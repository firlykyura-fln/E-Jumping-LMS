"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface MapelOpt {
  _id: string;
  nama: string;
}

/** Pilih mata pelajaran yang diampu guru (checkbox, dibatasi `max`). */
export default function MapelPicker({
  value,
  onChange,
  max = 2,
}: {
  value: string[];
  onChange: (ids: string[]) => void;
  max?: number;
}) {
  const [options, setOptions] = useState<MapelOpt[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch("/api/admin/mapel")
      .then((r) => r.json())
      .then((d) => setOptions(Array.isArray(d) ? d : []))
      .catch(() => setOptions([]))
      .finally(() => setLoaded(true));
  }, []);

  function toggle(id: string) {
    if (value.includes(id)) onChange(value.filter((x) => x !== id));
    else if (value.length < max) onChange([...value, id]);
  }

  return (
    <div>
      <label className="lms-label">Mata Pelajaran Diampu (maks {max})</label>
      <div className="border border-border1 rounded-sm p-3 max-h-44 overflow-y-auto space-y-2">
        {loaded && options.length === 0 && (
          <p className="text-xs text-gray-500">
            Belum ada mata pelajaran.{" "}
            <Link href="/admin/kelola-mapel" className="text-accent underline">
              Tambahkan dulu
            </Link>
            .
          </p>
        )}
        {options.map((m) => {
          const aktif = value.includes(m._id);
          const penuh = !aktif && value.length >= max;
          return (
            <label
              key={m._id}
              className={`flex items-center gap-2 text-sm ${
                penuh ? "text-gray-600" : "text-gray-200"
              }`}
            >
              <input
                type="checkbox"
                checked={aktif}
                disabled={penuh}
                onChange={() => toggle(m._id)}
              />
              {m.nama}
            </label>
          );
        })}
      </div>
      <p className="text-[10px] text-gray-500 mt-1">
        Dipilih {value.length} dari {max}. Mapel ini yang bisa dijadwalkan untuk guru.
      </p>
    </div>
  );
}
