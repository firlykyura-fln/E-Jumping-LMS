"use client";

import { FormEvent, useEffect, useState } from "react";

/** Tombol + jendela kecil untuk mengganti password akun yang sedang login. */
export default function GantiPassword() {
  const [buka, setBuka] = useState(false);
  const [lama, setLama] = useState("");
  const [baru, setBaru] = useState("");
  const [ulang, setUlang] = useState("");
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [loading, setLoading] = useState(false);

  function tutup() {
    setBuka(false);
    setLama("");
    setBaru("");
    setUlang("");
    setError("");
    setSukses("");
  }

  useEffect(() => {
    if (!buka) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && tutup();
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [buka]);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSukses("");

    if (baru !== ulang) {
      setError("Konfirmasi password baru tidak sama.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/akun/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passwordLama: lama, passwordBaru: baru }),
    });
    setLoading(false);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data.message || "Gagal mengganti password.");
      return;
    }

    setSukses("Password berhasil diganti.");
    setLama("");
    setBaru("");
    setUlang("");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setBuka(true)}
        aria-label="Ganti password"
        title="Ganti password"
        className="w-9 h-9 rounded-sm border border-border1 flex items-center justify-center text-gray-400 hover:text-accent hover:border-accent transition-colors"
      >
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
          <circle cx="8" cy="15" r="4" />
          <path d="m10.85 12.15 8.65-8.65M17 6l3 3M14 9l2 2" />
        </svg>
      </button>

      {buka && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4"
          onMouseDown={(e) => e.target === e.currentTarget && tutup()}
          role="dialog"
          aria-modal="true"
          aria-label="Ganti password"
        >
          <div className="lms-card-hl w-full max-w-md p-8">
            <p className="lms-panel-title mb-6">Ganti Password</p>

            <form onSubmit={kirim} className="space-y-6">
              <div>
                <label className="lms-label">Password Lama</label>
                <input
                  type="password"
                  required
                  value={lama}
                  onChange={(e) => setLama(e.target.value)}
                  className="lms-input"
                  autoComplete="current-password"
                />
              </div>
              <div>
                <label className="lms-label">Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={baru}
                  onChange={(e) => setBaru(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="lms-input"
                  autoComplete="new-password"
                />
              </div>
              <div>
                <label className="lms-label">Ulangi Password Baru</label>
                <input
                  type="password"
                  required
                  value={ulang}
                  onChange={(e) => setUlang(e.target.value)}
                  className="lms-input"
                  autoComplete="new-password"
                />
              </div>

              {error && <p className="text-danger text-xs">{error}</p>}
              {sukses && <p className="text-green-400 text-xs">{sukses}</p>}

              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={tutup} className="btn-outline-danger">
                  {sukses ? "Tutup" : "Batal"}
                </button>
                <button type="submit" disabled={loading} className="btn-accent">
                  {loading ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
