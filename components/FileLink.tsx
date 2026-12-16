"use client";

/**
 * Tautan file lampiran (tugas/materi) yang bisa dibuka di tab baru atau diunduh.
 * PDF dan gambar tampil langsung di browser; file Word/Excel/PPT akan terunduh
 * (browser tidak bisa menampilkannya).
 */
export function namaFileDariUrl(url: string, nama?: string | null) {
  if (nama) return nama;
  const base = decodeURIComponent(url.split("/").pop() || url);
  return base.replace(/^\d{10,}-/, ""); // buang awalan timestamp dari upload
}

export default function FileLink({
  url,
  nama,
  className = "",
}: {
  url?: string | null;
  nama?: string | null;
  className?: string;
}) {
  if (!url) return <span className={className}>-</span>;
  const label = namaFileDariUrl(url, nama);
  return (
    <span className={`inline-flex flex-wrap items-center gap-3 ${className}`}>
      <a
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline underline-offset-2 break-all"
        title="Buka di tab baru"
      >
        {label}
      </a>
      <a href={url} download={label} className="btn-accent-solid-sm !text-[10px]">
        Unduh
      </a>
    </span>
  );
}
