"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const MARQUEE = "E-JUMPING PLATFORM ★ LMS SEKOLAH ★ BELAJAR ★ BERKARYA ★ ";

// Kotak role di halaman login (hanya tampilan, bukan pilihan)
const ROLES = ["Admin", "Guru", "Siswa", "Kurikulum", "Kepsek"];

function RoleBoxes({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {ROLES.map((r, i) => (
        <span key={r} className="login-role" style={{ animationDelay: `${i * 70}ms` }}>
          <span className="login-role-no">{String(i + 1).padStart(2, "0")}</span>
          <span className="login-role-name">{r}</span>
        </span>
      ))}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError(
        res.error.startsWith("Terlalu banyak")
          ? res.error
          : "Username atau password salah."
      );
      return;
    }

    router.push("/");
    router.refresh();
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-bgmain">
      {/* Lapisan latar: garis diagonal, garis pemisah, dan scanline/halftone */}
      <div className="login-bg" aria-hidden="true" />
      <div className="login-seam hidden lg:block" aria-hidden="true" />
      <div className="login-scan" aria-hidden="true" />

      <div className="relative z-10 min-h-screen grid lg:grid-cols-[1.15fr_0.85fr] pb-14">
        {/* ---------- Sisi kiri: hero (desktop) ---------- */}
        <section className="hidden lg:flex flex-col justify-center gap-7 pl-16 pr-12 py-16">
          <div className="flex items-center gap-3">
            <span className="bg-accent text-black -skew-x-12 px-3 py-1 text-[11px] font-black uppercase tracking-widest">
              <span className="inline-block skew-x-12">
                Login Portal
              </span>
            </span>
            <span className="text-[11px] font-bold uppercase tracking-widest text-gray-500">
              Sistem Informasi Akademik Sekolah
            </span>
          </div>

          <div>
            <h1 className="text-7xl xl:text-8xl font-black italic uppercase leading-[0.88] tracking-tight text-ink">
              E-Jumping
            </h1>
            <div className="mt-3 inline-block bg-accent text-black -skew-x-12 px-5 py-2">
              <span className="inline-block skew-x-12 text-3xl xl:text-4xl font-black italic uppercase tracking-tight">
                Platform
              </span>
            </div>
          </div>

          <p className="max-w-md text-sm font-semibold uppercase tracking-wide text-gray-300">
            Masuk ke dunia belajarmu. Tugas, ujian, dan nilai menunggu.
          </p>

          <div className="login-tv max-w-md">
            <div className="login-tv-bar">
              <span />
              <span />
              <span />
              <b>CH. 04</b>
            </div>
            <div className="login-tv-screen">
              <p>&gt; AUTENTIKASI PENGGUNA</p>
              <p>
                &gt; MASUKKAN USERNAME<span className="login-caret" />
              </p>
            </div>
          </div>

          <div>
            <p className="text-[10px] font-black italic uppercase tracking-widest text-gray-500 mb-3">
              Masuk sebagai
            </p>
            <RoleBoxes />
          </div>
        </section>

        {/* ---------- Sisi kanan: form ---------- */}
        <section className="flex flex-col items-center justify-center px-6 py-14">
          {/* Judul ringkas untuk layar kecil */}
          <div className="lg:hidden mb-10 text-center">
            <h1 className="text-5xl font-black italic uppercase leading-none tracking-tight text-ink">
              E-Jumping
            </h1>
            <div className="mt-2 inline-block bg-accent text-black -skew-x-12 px-4 py-1">
              <span className="inline-block skew-x-12 text-lg font-black italic uppercase">
                Platform
              </span>
            </div>
            <RoleBoxes className="justify-center mt-6" />
          </div>

          <div className="relative w-full max-w-sm login-rise">
            <span className="absolute -top-4 left-6 z-10 bg-accent text-black -skew-x-12 px-4 py-1 text-xs font-black uppercase tracking-widest">
              <span className="inline-block skew-x-12">Login System</span>
            </span>

            <div className="bg-panel border-2 border-accent shadow-[6px_6px_0_0_rgb(var(--accent)/0.85)] p-8 pt-10">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="username" className="lms-label">
                    Username
                  </label>
                  <input
                    id="username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Masukkan Username Anda"
                    className="login-input"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <label htmlFor="password" className="lms-label">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPw ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan Password Anda"
                      className="login-input pr-11"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw((v) => !v)}
                      aria-label={showPw ? "Sembunyikan password" : "Tampilkan password"}
                      className="absolute right-0 top-0 h-full w-11 flex items-center justify-center text-gray-500 hover:text-accent transition-colors"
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
                        aria-hidden="true"
                      >
                        {showPw ? (
                          <>
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <path d="m1 1 22 22" />
                          </>
                        ) : (
                          <>
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                            <circle cx="12" cy="12" r="3" />
                          </>
                        )}
                      </svg>
                    </button>
                  </div>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="border-l-4 border-danger bg-danger/10 text-danger px-3 py-2 text-xs font-bold"
                  >
                    {error}
                  </p>
                )}

                <button type="submit" disabled={loading} className="login-btn">
                  <span className="login-btn-inner">
                    {loading ? "Memproses..." : "Login System"}
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </button>
              </form>

              <p className="text-center text-[11px] text-gray-500 mt-6">
                Lupa Password?{" "}
                <span className="text-accent font-bold">Hubungi Admin Sekolah</span>
              </p>
              <p className="text-center text-[11px] mt-3">
                <Link href="/" className="text-gray-500 hover:text-accent transition-colors">
                  &larr; Kembali ke beranda
                </Link>
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Pita teks berjalan di bawah */}
      <div className="login-marquee" aria-hidden="true">
        <div className="login-marquee-track">
          <span>{MARQUEE.repeat(8)}</span>
          <span>{MARQUEE.repeat(8)}</span>
        </div>
      </div>
    </div>
  );
}
