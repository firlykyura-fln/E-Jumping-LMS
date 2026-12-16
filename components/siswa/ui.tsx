import Link from "next/link";

export function Panel({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`lms-card p-7 ${className}`}
    >
      {children}
    </div>
  );
}

export function PanelTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-ink font-extrabold uppercase text-sm mb-4">
      <span className="inline-block w-[3px] h-4 bg-accent -skew-x-12" />
      {children}
    </p>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-accent font-extrabold uppercase text-xs mb-3">
      <span className="inline-block w-[3px] h-3.5 bg-accent -skew-x-12" />
      {children}
    </p>
  );
}

export function Loading({ text = "Memuat data..." }: { text?: string }) {
  return <p className="text-sm text-gray-500 py-6 text-center">{text}</p>;
}

export function BackButton({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-2 border border-border1 bg-panel2 text-gray-200 hover:border-accent hover:text-accent text-[11px] font-bold uppercase tracking-wide px-3 py-2 rounded-sm transition-colors"
    >
      <span aria-hidden>←</span> {label}
    </Link>
  );
}

export function OutlineBtn({
  children,
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      className={`border border-gray-500 text-gray-200 hover:border-accent hover:text-accent bg-transparent text-[10px] font-bold uppercase tracking-wide px-4 py-1.5 rounded-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${className}`}
    >
      {children}
    </button>
  );
}

export function fmtTanggal(d?: string | Date | null, withTime = false) {
  if (!d) return "-";
  return new Date(d).toLocaleString(
    "id-ID",
    withTime
      ? { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }
      : { day: "numeric", month: "short", year: "numeric" }
  );
}

/** "2 jam lalu" / "3 hari lagi" */
export function relTime(dateStr?: string | null) {
  if (!dateStr) return "-";
  const diff = new Date(dateStr).getTime() - Date.now();
  const abs = Math.abs(diff);
  const mins = Math.floor(abs / 60000);
  const hours = Math.floor(mins / 60);
  const days = Math.floor(hours / 24);
  let label: string;
  if (mins < 1) return "Baru saja";
  if (mins < 60) label = `${mins} menit`;
  else if (hours < 24) label = `${hours} jam`;
  else label = `${days} hari`;
  return diff < 0 ? `${label} lalu` : `${label} lagi`;
}

/** "Hari ini, 23:59" / "Besok, 23:59" / "27 Okt 2026" */
export function labelDeadline(d?: string | null) {
  if (!d) return "Tanpa batas";
  const date = new Date(d);
  const now = new Date();
  const jam = date
    .toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" })
    .replace(".", ":");
  const startOf = (x: Date) =>
    new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diffDays = Math.round((startOf(date) - startOf(now)) / 86400000);
  if (diffDays === 0) return `Hari ini, ${jam}`;
  if (diffDays === 1) return `Besok, ${jam}`;
  return fmtTanggal(date);
}

export const statusProyekClass: Record<string, string> = {
  "Dalam Proses": "text-accent",
  Baru: "text-blue-400",
  "Menunggu Review": "text-amber-400",
  Selesai: "text-green-400",
};
