"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WorldClock from "@/components/WorldClock";

function IconRiwayat() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
      <path d="M3 3v5h5" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function IconAdmin() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4 6v6c0 4.5 3.2 8 8 9 4.8-1 8-4.5 8-9V6l-8-3Z" />
      <path d="m9 12 2 2 4-4" />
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

function IconGuru() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.418 3.582-7 8-7s8 2.582 8 7" />
      <path d="m17 5 1.5 1.5L21 4" />
    </svg>
  );
}

function IconPetugas() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="4" y="4" width="16" height="16" rx="2" />
      <circle cx="12" cy="10" r="3" />
      <path d="M8 17c0-2.2 1.8-3.5 4-3.5s4 1.3 4 3.5" />
    </svg>
  );
}

function IconSiswa() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="9" cy="8" r="3" />
      <circle cx="17" cy="8" r="3" />
      <path d="M2 20c0-3.314 2.686-6 7-6s7 2.686 7 6" />
      <path d="M14 14.5c3.5.3 6 2.5 6 5.5" />
    </svg>
  );
}

function IconMapel() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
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
  { href: "/admin/dashboard", label: "Riwayat Aktivitas", Icon: IconRiwayat },
  { href: "/admin/kelola-kelas", label: "Kelola Kelas", Icon: IconKelas },
  { href: "/admin/kelola-mapel", label: "Kelola Mapel", Icon: IconMapel },
  { href: "/admin/jadwal", label: "Jadwal Mengajar", Icon: IconJadwal },
  { href: "/admin/kelola-guru", label: "Kelola Guru", Icon: IconGuru },
  { href: "/admin/kelola-petugas", label: "Kelola Petugas", Icon: IconPetugas },
  { href: "/admin/kelola-siswa", label: "Kelola Siswa", Icon: IconSiswa },
  { href: "/admin/kelola-admin", label: "Kelola Admin", Icon: IconAdmin },
];

export default function Sidebar({ name }: { name: string }) {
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
          Admin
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
