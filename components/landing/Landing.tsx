import Link from "next/link";

const MARQUEE = "E-JUMPING PLATFORM ★ LMS SEKOLAH ★ BELAJAR ★ MENGAJAR ★ BERKARYA ★ ";

const NAV = [
  { href: "#fitur", label: "Fitur" },
  { href: "#peran", label: "Peran" },
  { href: "#alur", label: "Alur" },
  { href: "#faq", label: "FAQ" },
];

const FITUR = [
  {
    judul: "Jadwal Pelajaran",
    isi: "Jadwal Senin sampai Jumat per kelas dan per guru. Jam yang bentrok otomatis ditolak.",
  },
  {
    judul: "Materi & Tugas",
    isi: "Guru membagikan materi dan tugas, siswa mengumpulkan langsung, lalu guru memberi nilai dan catatan.",
  },
  {
    judul: "Kuis & Ujian Online",
    isi: "Soal pilihan ganda dan essay dengan timer. Pilihan ganda dikoreksi otomatis, soal bisa diimpor dari file.",
  },
  {
    judul: "Nilai yang Jelas",
    isi: "Nilai akhir dihitung dari tugas dan ujian, status lulus mengikuti KKM. Guru bisa menyembunyikan nilai dari siswa.",
  },
  {
    judul: "Proyek",
    isi: "Proyek kelompok lengkap dengan tahapan, lampiran, dan status pengerjaan yang bisa dipantau.",
  },
  {
    judul: "Laporan & Rekap",
    isi: "Kurikulum dan kepala sekolah memantau data sekolah dan mengunduh laporan dalam format Excel.",
  },
  {
    judul: "Import Excel",
    isi: "Data siswa, guru, dan kelas dimasukkan sekaligus lewat Excel, dengan pratinjau sebelum disimpan.",
  },
  {
    judul: "Riwayat & Keamanan",
    isi: "Perubahan data dan percobaan akses tanpa izin tercatat. Admin mendapat notifikasi kejadian penting.",
  },
];

const PERAN = [
  {
    nama: "Admin",
    isi: "Mengelola akun, kelas, mata pelajaran, jadwal, dan memantau riwayat aktivitas.",
  },
  {
    nama: "Guru",
    isi: "Mengajar, membuat materi, tugas, kuis, dan ujian, memberi nilai, serta mengurus kelas sebagai wali.",
  },
  {
    nama: "Siswa",
    isi: "Belajar dari materi, mengerjakan tugas, kuis, dan ujian, serta melihat jadwal dan nilainya.",
  },
  {
    nama: "Kurikulum",
    isi: "Memantau guru, materi, tugas, ujian, proyek, dan jadwal, serta menyusun rekap nilai.",
  },
  {
    nama: "Kepala Sekolah",
    isi: "Melihat ringkasan guru, siswa, dan proyek, lalu mengunduh laporan untuk keputusan sekolah.",
  },
];

const ALUR = [
  {
    judul: "Admin menyiapkan data",
    isi: "Kelas, mata pelajaran, guru, jadwal, dan akun siswa dibuat atau diimpor dari Excel.",
  },
  {
    judul: "Guru mengajar",
    isi: "Guru membagikan materi, memberi tugas, dan membuat kuis atau ujian untuk kelasnya.",
  },
  {
    judul: "Siswa belajar, sekolah memantau",
    isi: "Siswa mengerjakan dan melihat hasilnya, sementara kurikulum dan kepala sekolah memantau perkembangan.",
  },
];

const FAQ = [
  {
    q: "Bagaimana cara mendapatkan akun?",
    a: "Akun dibuat oleh admin sekolah. Hubungi admin atau pihak sekolahmu untuk mendapatkan username dan password.",
  },
  {
    q: "Saya lupa password. Apa yang harus dilakukan?",
    a: "Hubungi admin sekolah untuk mengatur ulang password. Setelah masuk, kamu bisa menggantinya sendiri lewat ikon kunci di bagian atas halaman.",
  },
  {
    q: "Perangkat apa yang dibutuhkan?",
    a: "Cukup browser modern di laptop, tablet, atau HP dengan koneksi internet. Tidak perlu memasang aplikasi.",
  },
  {
    q: "Apakah data saya aman?",
    a: "Setiap peran hanya bisa membuka halamannya sendiri. Perubahan data dan percobaan akses tanpa izin dicatat, dan login dikunci sementara setelah beberapa kali gagal.",
  },
];

const nomor = (i: number) => String(i + 1).padStart(2, "0");

export default function Landing() {
  const tahun = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-bgmain">
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 bg-accent text-black font-bold px-4 py-2"
      >
        Lewati ke konten
      </a>

      {/* ---------- Navigasi ---------- */}
      <header className="sticky top-0 z-40 border-b border-border1 bg-bgmain/90 backdrop-blur">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between gap-6">
          <Link href="/" className="flex items-center gap-3" aria-label="E-Jumping Platform, beranda">
            <span className="bg-accent text-black -skew-x-12 px-3 py-1">
              <span className="inline-block skew-x-12 font-display text-sm font-black italic tracking-wide">
                E-JUMPING
              </span>
            </span>
          </Link>

          <nav aria-label="Menu utama" className="hidden md:flex items-center gap-8">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="text-[11px] font-bold uppercase tracking-widest text-gray-400 hover:text-accent transition-colors"
              >
                {n.label}
              </a>
            ))}
          </nav>

          <Link href="/login" className="btn-accent whitespace-nowrap">
            Masuk
          </Link>
        </div>
      </header>

      <main id="konten">
        {/* ---------- Hero ---------- */}
        <section className="relative overflow-hidden border-b border-border1">
          <div className="login-bg" aria-hidden="true" />
          <div className="login-scan" aria-hidden="true" />

          <div className="relative z-10 mx-auto max-w-6xl px-6 py-20 lg:py-28 grid lg:grid-cols-[1.1fr_0.9fr] gap-14 items-center">
            <div>
              <p className="inline-block bg-accent text-black -skew-x-12 px-3 py-1 mb-8">
                <span className="inline-block skew-x-12 text-[11px] font-black uppercase tracking-widest">
                  LMS Sekolah
                </span>
              </p>

              <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black italic uppercase leading-[0.95] tracking-tight text-ink">
                Belajar, mengajar, dan mengelola sekolah
              </h1>
              <div className="mt-4 inline-block bg-accent text-black -skew-x-12 px-5 py-2">
                <span className="inline-block skew-x-12 font-display text-xl sm:text-2xl xl:text-3xl font-black italic uppercase">
                  dalam satu platform
                </span>
              </div>

              <p className="mt-8 max-w-xl text-sm sm:text-base leading-relaxed text-gray-300">
                E-Jumping menyatukan jadwal pelajaran, materi, tugas, kuis, ujian online, nilai,
                dan laporan. Setiap peran punya halamannya sendiri, jelas dan mudah dipakai.
              </p>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href="/login" className="login-btn !w-auto">
                  <span className="login-btn-inner !px-8">
                    Masuk ke Platform
                    <span aria-hidden="true">&rarr;</span>
                  </span>
                </Link>
                <a href="#fitur" className="lms-back">
                  Lihat Fitur
                </a>
              </div>

              <p className="mt-6 text-[11px] text-gray-500">
                Akun dibuat oleh admin sekolah. Belum punya akun? Hubungi admin sekolahmu.
              </p>
            </div>

            {/* Contoh tampilan (ilustrasi) */}
            <div className="login-rise">
              <div className="login-tv w-full max-w-md lg:ml-auto">
                <div className="login-tv-bar">
                  <span />
                  <span />
                  <span />
                  <b>CONTOH TAMPILAN</b>
                </div>
                <div className="p-5 space-y-5 bg-panel">
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      ["Tugas", "3"],
                      ["Kuis", "1"],
                      ["Rata-rata", "86"],
                    ].map(([label, nilai]) => (
                      <div key={label} className="border border-border1 bg-panel2 px-3 py-3">
                        <p className="text-2xl font-black text-ink leading-none">{nilai}</p>
                        <p className="mt-1.5 text-[9px] font-bold uppercase tracking-wide text-gray-500">
                          {label}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div>
                    <p className="lms-panel-title mb-3">Jadwal Hari Ini</p>
                    <ul className="space-y-2">
                      {[
                        ["07:00", "Matematika"],
                        ["08:30", "Biologi"],
                        ["10:15", "Bahasa Indonesia"],
                      ].map(([jam, mapel]) => (
                        <li
                          key={jam}
                          className="flex items-center gap-3 border border-border1 bg-panel2 border-l-4 border-l-accent px-3 py-2"
                        >
                          <span className="font-mono text-[11px] text-accent">{jam}</span>
                          <span className="text-xs font-bold text-ink">{mapel}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-wide text-gray-500 mb-2">
                      <span>Nilai akhir</span>
                      <span className="text-accent">Lulus</span>
                    </div>
                    <div className="h-2 bg-border1">
                      <div className="h-full w-[86%] bg-accent" />
                    </div>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[10px] text-gray-600 lg:text-right">
                Ilustrasi tampilan, bukan data sebenarnya.
              </p>
            </div>
          </div>
        </section>

        {/* ---------- Pita berjalan ---------- */}
        <div className="landing-marquee" aria-hidden="true">
          <div className="login-marquee-track">
            <span>{MARQUEE.repeat(8)}</span>
            <span>{MARQUEE.repeat(8)}</span>
          </div>
        </div>

        {/* ---------- Fitur ---------- */}
        <section id="fitur" className="mx-auto max-w-6xl px-6 py-24">
          <p className="lms-panel-title mb-4">Fitur</p>
          <h2 className="font-display text-3xl sm:text-4xl font-black italic uppercase leading-tight text-ink max-w-2xl">
            Semua yang dibutuhkan sekolah
          </h2>
          <p className="mt-4 max-w-xl text-sm text-gray-400 leading-relaxed">
            Dari jadwal sampai laporan, semuanya ada di satu tempat dan saling terhubung.
          </p>

          <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {FITUR.map((f, i) => (
              <article key={f.judul} className="landing-card p-7">
                <p className="font-display text-3xl font-black italic text-accent/80 leading-none">
                  {nomor(i)}
                </p>
                <h3 className="mt-5 text-sm font-extrabold uppercase tracking-wide text-ink">
                  {f.judul}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-gray-400">{f.isi}</p>
              </article>
            ))}
          </div>
        </section>

        {/* ---------- Peran ---------- */}
        <section id="peran" className="border-y border-border1 bg-panel/60">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <p className="lms-panel-title mb-4">Peran</p>
            <h2 className="font-display text-3xl sm:text-4xl font-black italic uppercase leading-tight text-ink max-w-2xl">
              Satu platform, lima peran
            </h2>
            <p className="mt-4 max-w-xl text-sm text-gray-400 leading-relaxed">
              Setiap pengguna hanya melihat menu yang sesuai tugasnya.
            </p>

            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {PERAN.map((p, i) => (
                <article key={p.nama} className="landing-card bg-panel2 p-7">
                  <span className="login-role">
                    <span className="login-role-no">{nomor(i)}</span>
                    <span className="login-role-name">{p.nama}</span>
                  </span>
                  <p className="mt-6 text-xs leading-relaxed text-gray-400">{p.isi}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Alur ---------- */}
        <section id="alur" className="mx-auto max-w-6xl px-6 py-24">
          <p className="lms-panel-title mb-4">Alur</p>
          <h2 className="font-display text-3xl sm:text-4xl font-black italic uppercase leading-tight text-ink max-w-2xl">
            Cara kerjanya sederhana
          </h2>

          <ol className="mt-14 grid gap-7 md:grid-cols-3">
            {ALUR.map((a, i) => (
              <li key={a.judul} className="landing-card p-8">
                <span className="inline-block bg-accent text-black -skew-x-12 px-4 py-1">
                  <span className="inline-block skew-x-12 font-display text-xl font-black italic">
                    {nomor(i)}
                  </span>
                </span>
                <h3 className="mt-6 text-sm font-extrabold uppercase tracking-wide text-ink">
                  {a.judul}
                </h3>
                <p className="mt-3 text-xs leading-relaxed text-gray-400">{a.isi}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* ---------- FAQ ---------- */}
        <section id="faq" className="border-t border-border1 bg-panel/60">
          <div className="mx-auto max-w-3xl px-6 py-24">
            <p className="lms-panel-title mb-4">FAQ</p>
            <h2 className="font-display text-3xl sm:text-4xl font-black italic uppercase leading-tight text-ink">
              Pertanyaan umum
            </h2>

            <div className="mt-12 space-y-4">
              {FAQ.map((f) => (
                <details key={f.q} className="landing-faq group">
                  <summary>
                    <span>{f.q}</span>
                    <span aria-hidden="true" className="landing-faq-plus" />
                  </summary>
                  <p className="px-6 pb-6 text-xs leading-relaxed text-gray-400">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Ajakan masuk ---------- */}
        <section className="relative overflow-hidden bg-accent text-black">
          <div className="mx-auto max-w-6xl px-6 py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-black italic uppercase leading-tight">
                Siap mulai?
              </h2>
              <p className="mt-2 text-sm font-semibold">
                Masuk dengan akun dari sekolahmu dan lanjutkan aktivitasmu.
              </p>
            </div>
            <Link
              href="/login"
              className="bg-black text-accent font-black italic uppercase tracking-wider text-sm px-8 py-3 border-2 border-black hover:bg-transparent hover:text-black transition-colors"
            >
              Masuk ke Platform &rarr;
            </Link>
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer className="border-t border-border1">
        <div className="mx-auto max-w-6xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display text-sm font-black italic uppercase text-ink">
              E-Jumping Platform
            </p>
            <p className="mt-1 text-[11px] text-gray-500">Sistem Informasi Akademik Sekolah</p>
          </div>
          <nav aria-label="Tautan footer" className="flex flex-wrap gap-6">
            {NAV.map((n) => (
              <a
                key={n.href}
                href={n.href}
                className="text-[11px] font-bold uppercase tracking-widest text-gray-500 hover:text-accent transition-colors"
              >
                {n.label}
              </a>
            ))}
            <Link
              href="/login"
              className="text-[11px] font-bold uppercase tracking-widest text-accent hover:underline"
            >
              Masuk
            </Link>
          </nav>
        </div>
        <p className="border-t border-border1 py-5 text-center text-[10px] text-gray-600">
          &copy; {tahun} E-Jumping Platform. Seluruh hak dilindungi.
        </p>
      </footer>
    </div>
  );
}
