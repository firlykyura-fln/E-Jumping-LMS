"use client";

import { useEffect, useState } from "react";

// Tanggal, jam, dan cuaca ala HUD Persona 4.
// Jam mengikuti waktu perangkat; cuaca dari /api/cuaca (Open-Meteo).

interface Cuaca {
  suhu: number;
  kode: number;
  siang: boolean;
  lokasi: string;
}

type Ikon = "cerah" | "malam" | "berawan-sebagian" | "mendung" | "kabut" | "hujan" | "petir" | "salju";

const HARI = ["MIN", "SEN", "SEL", "RAB", "KAM", "JUM", "SAB"];

function fase(jam: number) {
  if (jam < 5) return "Dini Hari";
  if (jam < 11) return "Pagi";
  if (jam < 15) return "Siang";
  if (jam < 18) return "Sore";
  if (jam < 19) return "Petang";
  return "Malam";
}

// Kode cuaca WMO -> label + ikon
function infoCuaca(kode: number, siang: boolean): { label: string; ikon: Ikon } {
  if (kode === 0) return { label: "Cerah", ikon: siang ? "cerah" : "malam" };
  if (kode === 1) return { label: "Cerah Berawan", ikon: siang ? "berawan-sebagian" : "malam" };
  if (kode === 2) return { label: "Berawan", ikon: "berawan-sebagian" };
  if (kode === 3) return { label: "Mendung", ikon: "mendung" };
  if (kode === 45 || kode === 48) return { label: "Berkabut", ikon: "kabut" };
  if (kode >= 51 && kode <= 57) return { label: "Gerimis", ikon: "hujan" };
  if (kode >= 61 && kode <= 67) return { label: "Hujan", ikon: "hujan" };
  if (kode >= 71 && kode <= 77) return { label: "Salju", ikon: "salju" };
  if (kode >= 80 && kode <= 82) return { label: "Hujan Deras", ikon: "hujan" };
  if (kode === 85 || kode === 86) return { label: "Salju", ikon: "salju" };
  if (kode >= 95) return { label: "Badai Petir", ikon: "petir" };
  return { label: "Berawan", ikon: "mendung" };
}

function IkonCuaca({ ikon }: { ikon: Ikon }) {
  const props = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };
  const awan = "M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z";

  switch (ikon) {
    case "cerah":
      return (
        <svg {...props}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      );
    case "malam":
      return (
        <svg {...props}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      );
    case "berawan-sebagian":
      return (
        <svg {...props}>
          <path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41" />
          <path d="M15.947 12.65a4 4 0 0 0-5.925-4.128" />
          <path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z" />
        </svg>
      );
    case "kabut":
      return (
        <svg {...props}>
          <path d="M4 8h16M2 12h14M6 16h16M4 20h10" />
        </svg>
      );
    case "hujan":
      return (
        <svg {...props}>
          <path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" />
          <path d="M16 14v6M8 14v6M12 16v6" />
        </svg>
      );
    case "petir":
      return (
        <svg {...props}>
          <path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973" />
          <path d="m13 12-3 5h4l-3 5" />
        </svg>
      );
    case "salju":
      return (
        <svg {...props}>
          <path d="M12 2v20M4.9 7l14.2 10M4.9 17 19.1 7" />
        </svg>
      );
    default:
      return (
        <svg {...props}>
          <path d={awan} />
        </svg>
      );
  }
}

const dua = (n: number) => String(n).padStart(2, "0");

export default function WorldClock() {
  const [now, setNow] = useState<Date | null>(null);
  const [cuaca, setCuaca] = useState<Cuaca | null>(null);
  const [gagal, setGagal] = useState(false);

  // Jam berdetak tiap detik (baru dirender setelah mount agar tidak beda dengan server)
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Cuaca diperbarui tiap 10 menit
  useEffect(() => {
    let batal = false;

    async function muat() {
      try {
        const res = await fetch("/api/cuaca");
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!batal) {
          setCuaca(data);
          setGagal(false);
        }
      } catch {
        if (!batal) setGagal(true);
      }
    }

    muat();
    const t = setInterval(muat, 10 * 60 * 1000);
    return () => {
      batal = true;
      clearInterval(t);
    };
  }, []);

  const info = cuaca ? infoCuaca(cuaca.kode, cuaca.siang) : null;

  return (
    <div
      className="border-t border-border1 px-4 py-4 select-none"
      aria-label="Tanggal, waktu, dan cuaca"
    >
      {!now ? (
        <div className="h-[118px]" />
      ) : (
        <>
          <div className="flex items-end gap-2">
            <span className="text-4xl font-black italic leading-none text-ink tabular-nums">
              {now.getMonth() + 1}/{now.getDate()}
            </span>
            <span className="mb-0.5 bg-accent text-black text-[10px] font-extrabold px-1.5 py-0.5 rounded-sm -skew-x-12">
              {HARI[now.getDay()]}
            </span>
          </div>

          <p className="mt-2 text-[10px] uppercase tracking-widest text-gray-500">
            {fase(now.getHours())}
          </p>
          <p className="text-lg font-extrabold tabular-nums text-accent leading-tight">
            {dua(now.getHours())}:{dua(now.getMinutes())}
            <span className="text-xs text-gray-500">:{dua(now.getSeconds())}</span>
          </p>

          <div className="mt-3 flex items-center gap-3 border-t border-border1/60 pt-3">
            {info && cuaca ? (
              <>
                <div className="w-9 h-9 rounded-sm border border-accent/60 text-accent flex items-center justify-center shrink-0">
                  <IkonCuaca ikon={info.ikon} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold uppercase text-ink leading-tight">
                    {info.label} <span className="text-accent">{cuaca.suhu}°C</span>
                  </p>
                  <p className="text-[10px] uppercase tracking-wide text-gray-500 truncate">
                    {cuaca.lokasi}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-[10px] uppercase tracking-wide text-gray-500">
                {gagal ? "Cuaca tidak tersedia" : "Memuat cuaca..."}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
}
