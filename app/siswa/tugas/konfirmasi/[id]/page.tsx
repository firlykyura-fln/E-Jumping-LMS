"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";
import { Loading } from "@/components/siswa/ui";

export default function KonfirmasiUploadPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [sub, setSub] = useState<any>(null);

  useEffect(() => {
    fetch(`/api/siswa/tugas/${id}`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.submission) router.replace("/siswa/tugas");
        else setSub(d.submission);
      })
      .catch(() => router.replace("/siswa/tugas"));
  }, [id, router]);

  if (!sub) {
    return (
      <div>
        <Topbar title="Konfirmasi Upload" />
        <Loading />
      </div>
    );
  }

  const waktu = new Date(sub.submittedAt);
  const hariIni = waktu.toDateString() === new Date().toDateString();
  const jam = waktu.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }).replace(".", ":");
  const waktuLabel = hariIni
    ? `Hari ini, pukul ${jam} WIB`
    : `${waktu.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}, pukul ${jam} WIB`;

  return (
    <div>
      <Topbar title="Konfirmasi Upload" />
      <div className="p-8 flex justify-center pt-16">
        <div className="w-full max-w-md bg-panel border border-accent rounded-md p-6 text-center shadow-[0_0_24px_rgba(255,214,10,0.08)]">
          <div className="w-14 h-14 rounded-full border-2 border-accent mx-auto flex items-center justify-center text-accent">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m5 12 5 5 9-10" />
            </svg>
          </div>
          <h2 className="text-accent font-extrabold uppercase text-lg mt-4">Tugas Berhasil Terkirim!</h2>
          <p className="text-[10px] text-gray-500 mt-1">
            Berkas kamu telah sukses dicatat oleh sistem e-learning.
          </p>

          <div className="bg-bgmain border border-border1 rounded-sm mt-5 text-left">
            {[
              ["Nama Berkas", sub.fileName, "text-ink"],
              ["Ukuran File", sub.sizeLabel, "text-ink"],
              ["Waktu Pengiriman", waktuLabel, "text-blue-400"],
            ].map(([k, v, c], i) => (
              <div key={k} className={`flex justify-between gap-4 px-3 py-2.5 text-[10px] ${i > 0 ? "border-t border-border1" : ""}`}>
                <span className="uppercase text-gray-500">{k}</span>
                <span className={`font-bold text-right break-all ${c}`}>{v}</span>
              </div>
            ))}
          </div>

          <button onClick={() => router.push("/siswa/tugas")} className="btn-accent w-full mt-5">
            Kembali ke Daftar Tugas Utama
          </button>
        </div>
      </div>
    </div>
  );
}
