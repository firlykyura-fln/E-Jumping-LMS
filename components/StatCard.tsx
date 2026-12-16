// Kartu statistik dengan ikon, dipakai di dashboard admin dan guru
// (gayanya sama dengan kartu di dashboard siswa).
export default function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
}) {
  return (
    <div className="lms-card p-5 flex items-center gap-4">
      <div className="w-10 h-10 rounded-sm border border-accent/60 text-accent flex items-center justify-center shrink-0">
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
          {icon}
        </svg>
      </div>
      <div>
        <p className="text-2xl font-extrabold text-ink leading-none">{value}</p>
        <p className="text-[10px] uppercase text-gray-400 tracking-wide mt-1.5">
          {label}
        </p>
      </div>
    </div>
  );
}
