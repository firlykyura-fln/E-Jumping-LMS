"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WorldClock from "@/components/WorldClock";

function IconDashboard() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  );
}

function IconUjian() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 2h6a1 1 0 0 1 1 1v1H8V3a1 1 0 0 1 1-1Z" />
      <rect x="5" y="4" width="14" height="18" rx="2" />
      <path d="M9 11h6M9 15h6M9 19h3" />
    </svg>
  );
}

function IconAssessment() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />
      <path d="m9 13 2 2 4-4" />
    </svg>
  );
}

function IconKelas() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" />
    </svg>
  );
}

function IconNilai() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
    </svg>
  );
}

function IconJadwal() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4M16 2v4M3 10h18" />
    </svg>
  );
}

const menuItems = [
  { href: "/guru/dashboard", label: "Dashboard", Icon: IconDashboard },
  { href: "/guru/jadwal", label: "Jadwal Mengajar", Icon: IconJadwal },
  { href: "/guru/ujian", label: "Ujian", Icon: IconUjian },
  { href: "/guru/assessment", label: "Assessment", Icon: IconAssessment },
  { href: "/guru/kelola-kelas", label: "Kelola Kelas", Icon: IconKelas },
  { href: "/guru/nilai", label: "Nilai", Icon: IconNilai },
];

export default function GuruSidebar({ name }: { name: string }) {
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
          Guru Utama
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
