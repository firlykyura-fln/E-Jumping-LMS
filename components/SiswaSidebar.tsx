"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WorldClock from "@/components/WorldClock";

const svgProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

function IconDashboard() {
  return (
    <svg {...svgProps}>
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10Z" />
    </svg>
  );
}
function IconMateri() {
  return (
    <svg {...svgProps}>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" />
      <path d="M4 19a2 2 0 0 1 2-2h13" />
    </svg>
  );
}
function IconKuis() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01" />
    </svg>
  );
}
function IconUjian() {
  return (
    <svg {...svgProps}>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </svg>
  );
}
function IconTugas() {
  return (
    <svg {...svgProps}>
      <path d="M9 2h6a1 1 0 0 1 1 1v1H8V3a1 1 0 0 1 1-1Z" />
      <rect x="5" y="4" width="14" height="18" rx="2" />
    </svg>
  );
}
function IconProyek() {
  return (
    <svg {...svgProps}>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </svg>
  );
}
function IconRiwayat() {
  return (
    <svg {...svgProps}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconJadwal() {
  return (
    <svg {...svgProps}>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4M16 2v4M3 10h18" />
    </svg>
  );
}

const menuItems = [
  { href: "/siswa/dashboard", label: "Dashboard", Icon: IconDashboard },
  { href: "/siswa/jadwal", label: "Jadwal", Icon: IconJadwal },
  { href: "/siswa/materi", label: "Materi", Icon: IconMateri },
  { href: "/siswa/ujian", label: "Ujian", Icon: IconUjian },
  { href: "/siswa/kuis", label: "Kuis", Icon: IconKuis },
  { href: "/siswa/tugas", label: "Tugas", Icon: IconTugas },
  { href: "/siswa/proyek", label: "Proyek", Icon: IconProyek },
  { href: "/siswa/riwayat", label: "Riwayat Aktivitas", Icon: IconRiwayat },
];

export default function SiswaSidebar({ name }: { name: string }) {
  const pathname = usePathname();

  return (
    <aside className="lms-sidebar w-60 shrink-0 min-h-screen flex flex-col">
      <div className="flex flex-col items-center py-8 border-b border-border1">
        <div className="lms-avatar mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/avatar-admin.svg"
            alt={`Foto profil ${name}`}
            className="w-full h-full object-cover"
          />
        </div>
        <p className="text-gray-100 font-display font-black italic text-sm uppercase text-center px-3 tracking-wide">
          {name}
        </p>
        <span className="lms-role-badge mt-2">
          Siswa Utama
        </span>
      </div>

      <nav className="flex-1 py-4">
        <p className="text-gray-600 text-[10px] uppercase tracking-widest px-4 mb-2">
          Menu Utama
        </p>
        {menuItems.map((item) => {
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          const Icon = item.Icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${active ? "sidebar-link-active" : ""}`}
            >
              <Icon />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <WorldClock />
    </aside>
  );
}
