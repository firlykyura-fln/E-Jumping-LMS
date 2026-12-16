"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import WorldClock from "@/components/WorldClock";

const ICONS: Record<string, React.ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </>
  ),
  guru: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c0-4.418 3.582-7 8-7s8 2.582 8 7" />
    </>
  ),
  siswa: (
    <>
      <path d="M22 10 12 5 2 10l10 5 10-5Z" />
      <path d="M6 12v5c0 1.657 2.686 3 6 3s6-1.343 6-3v-5" />
    </>
  ),
  jadwal: (
    <>
      <rect x="3" y="4" width="18" height="17" rx="2" />
      <path d="M8 2v4M16 2v4M3 10h18" />
    </>
  ),
  materi: (
    <>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5v14Z" />
      <path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" />
    </>
  ),
  tugas: (
    <>
      <rect x="5" y="4" width="14" height="18" rx="2" />
      <path d="M9 2h6v2H9zM9 11h6M9 15h6" />
    </>
  ),
  ujian: (
    <>
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" />
      <path d="M14 3v5h5M9 13h6M9 17h6" />
    </>
  ),
  proyek: (
    <>
      <rect x="3" y="7" width="18" height="13" rx="2" />
      <path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
    </>
  ),
  nilai: <path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />,
  summary: (
    <>
      <path d="M3 3v18h18" />
      <path d="M7 15l4-4 3 3 5-6" />
    </>
  ),
  download: (
    <>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="m7 10 5 5 5-5M12 15V3" />
    </>
  ),
};

export interface PetugasMenu {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
}

export default function PetugasSidebar({
  name,
  jabatan,
  sectionLabel,
  menu,
}: {
  name: string;
  jabatan: string;
  sectionLabel: string;
  menu: PetugasMenu[];
}) {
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
          {jabatan}
        </span>
      </div>

      <nav className="flex-1 py-4">
        <p className="text-gray-600 text-[10px] uppercase tracking-widest px-4 mb-2">
          {sectionLabel}
        </p>
        {menu.map((item) => {
          const active =
            pathname === item.href || pathname?.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`sidebar-link ${active ? "sidebar-link-active" : ""}`}
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {ICONS[item.icon]}
              </svg>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <WorldClock />
    </aside>
  );
}
