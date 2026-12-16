"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { timeAgo } from "@/lib/waktu";

interface Notif {
  _id: string;
  createdAt: string;
  level: "info" | "warning" | "danger";
  teks: string;
}

const WARNA: Record<Notif["level"], string> = {
  danger: "bg-danger",
  warning: "bg-amber-400",
  info: "bg-accent",
};

const IKON = (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
    <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
  </svg>
);

/**
 * Bell notifikasi. Untuk admin berisi kejadian penting (login gagal, akses ditolak,
 * perubahan admin). Peran lain belum punya notifikasi, jadi hanya menampilkan info kosong.
 */
export default function NotificationBell() {
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";
  const kunci = `lms-notif-dibaca-${session?.user?.id ?? ""}`;

  const [buka, setBuka] = useState(false);
  const [items, setItems] = useState<Notif[]>([]);
  const [terakhirBaca, setTerakhirBaca] = useState(0);
  const wadah = useRef<HTMLDivElement>(null);

  const muat = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await fetch("/api/admin/notifikasi");
      if (res.ok) setItems(await res.json());
    } catch {
      /* abaikan: bell hanya pelengkap */
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!session) return;
    try {
      setTerakhirBaca(Number(localStorage.getItem(kunci)) || 0);
    } catch {}
    muat();
    const t = setInterval(muat, 60_000);
    return () => clearInterval(t);
  }, [session, kunci, muat]);

  // tutup saat klik di luar
  useEffect(() => {
    function luar(e: MouseEvent) {
      if (wadah.current && !wadah.current.contains(e.target as Node)) setBuka(false);
    }
    document.addEventListener("mousedown", luar);
    return () => document.removeEventListener("mousedown", luar);
  }, []);

  const belumDibaca = items.filter(
    (n) => new Date(n.createdAt).getTime() > terakhirBaca
  ).length;

  function toggle() {
    const next = !buka;
    setBuka(next);
    if (next) {
      muat();
      const sekarang = Date.now();
      setTerakhirBaca(sekarang);
      try {
        localStorage.setItem(kunci, String(sekarang));
      } catch {}
    }
  }

  return (
    <div className="relative" ref={wadah}>
      <button
        type="button"
        onClick={toggle}
        aria-label={
          belumDibaca > 0 ? `Notifikasi, ${belumDibaca} belum dibaca` : "Notifikasi"
        }
        aria-expanded={buka}
        className="relative w-9 h-9 rounded-sm border border-border1 flex items-center justify-center text-gray-400 hover:text-accent hover:border-accent transition-colors"
      >
        {IKON}
        {belumDibaca > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-danger text-white text-[10px] font-bold flex items-center justify-center">
            {belumDibaca > 9 ? "9+" : belumDibaca}
          </span>
        )}
      </button>

      {buka && (
        <div className="absolute right-0 mt-3 w-96 max-w-[90vw] z-50 lms-card-hl shadow-2xl">
          <div className="px-5 py-4 border-b border-border1">
            <p className="lms-panel-title">Notifikasi</p>
          </div>

          {!isAdmin ? (
            <p className="px-5 py-8 text-xs text-gray-500 text-center">
              Belum ada notifikasi.
            </p>
          ) : items.length === 0 ? (
            <p className="px-5 py-8 text-xs text-gray-500 text-center">
              Tidak ada kejadian yang perlu diperhatikan.
            </p>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-border1/60">
              {items.map((n) => (
                <li key={n._id} className="px-5 py-3.5 flex gap-3">
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${WARNA[n.level]}`}
                  />
                  <div className="min-w-0">
                    <p className="text-xs text-ink leading-snug">{n.teks}</p>
                    <p className="text-[10px] text-gray-500 mt-1">
                      {timeAgo(n.createdAt)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {isAdmin && (
            <Link
              href="/admin/dashboard"
              onClick={() => setBuka(false)}
              className="block px-5 py-3.5 text-center text-[11px] font-bold uppercase tracking-wide text-accent border-t border-border1 hover:bg-panel2"
            >
              Lihat Semua Riwayat
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
