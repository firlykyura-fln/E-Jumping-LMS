# E-Jumping Platform — LMS Sekolah

Aplikasi LMS (Learning Management System) sekolah dibangun dengan Next.js 14 (App Router), TypeScript,
MongoDB (Mongoose), Tailwind CSS, NextAuth (JWT, login dengan username), dan ExcelJS (impor/ekspor Excel).

Semua folder (`app`, `lib`, `models`, `components`, `types`) berada di ROOT, tidak memakai folder `src`.

## Cara Menjalankan

1. Masuk ke folder proyek (folder yang berisi `package.json`):
   ```bash
   cd lms-sekolah-test
   ```
2. Install dependency:
   ```bash
   npm install
   ```
3. Siapkan `.env.local` (salin dari `.env.local.example` bila belum ada):
   ```
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/lms_sekolah?retryWrites=true&w=majority
   NEXTAUTH_SECRET=<string acak, mis. dari: openssl rand -base64 32>
   NEXTAUTH_URL=http://localhost:3000
   ```
   Di MongoDB Atlas, tambahkan IP kamu di *Network Access* (atau `0.0.0.0/0` hanya untuk development).
4. Buat akun awal (wajib sebelum bisa login):
   ```bash
   npm run seed
   ```
5. Jalankan:
   ```bash
   npm run dev
   ```
   Buka http://localhost:3000 (otomatis ke `/login`).

### Akun contoh dari seed

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| Guru (wali XII IPA 1) | `guru` | `guru123` |
| Siswa | `siswa1`, `siswa2`, `siswa3` | `siswa123` |
| Kurikulum | `kurikulum` | `petugas123` |
| Kepala Sekolah | `kepsek` | `petugas123` |

**Ganti semua password ini sebelum dipakai sungguhan.** Setiap akun bisa mengganti passwordnya sendiri lewat
ikon kunci di bagian atas halaman; admin juga bisa mereset lewat menu Kelola.

### Script lain
- `npm run seed:siswa` — tambah data siswa contoh.
- `npm run migrate:mapel` — jalankan sekali pada database lama agar teks mata pelajaran guru menjadi data mapel.

## Role dan Fitur

**Admin** — dashboard + riwayat aktivitas sistem (audit), kelola kelas, guru, siswa, petugas, admin, mata pelajaran,
dan jadwal mengajar (menolak jadwal bentrok). Impor Excel untuk guru dan siswa. Guru maksimal 2 mapel;
kapasitas kelas default 36.

**Guru** — dashboard, jadwal mengajar, kelola kelas, dan:
- **Ujian** (UTS, UAS, Ulangan Harian) dan **Kuis** (di Assessment): soal pilihan ganda + essay, impor Excel,
  timer, koreksi essay, serta tombol **Lihat Jawaban** untuk melihat jawaban per siswa.
- **Assessment**: materi, tugas (dengan lampiran dan mata pelajaran), proyek (tim dan nilai kelompok), kuis.
- **Nilai**: daftar tugas, rekap nilai per mata pelajaran, kelas, dan semester, halaman penilaian tugas, dan
  **Unduh Excel**.

**Siswa** — dashboard, jadwal, materi, ujian, kuis, tugas, proyek, dan **Riwayat Aktivitas**.
Siswa **tidak melihat angka nilai**, hanya status (sudah dikumpulkan / menunggu penilaian / sudah dinilai).

**Kurikulum** — lihat guru, siswa, jadwal, materi, tugas, ujian, proyek, dan **Nilai** (generate per mapel, kelas,
semester, dengan Unduh Excel dan detail per siswa).

**Kepala Sekolah** — dashboard, lihat guru, siswa, jadwal, **Lihat Nilai** (hanya baca), proyek, summary proyek,
dan **Download Laporan** (Summary Proyek, Data Siswa, Nilai Akhir).

## Aturan Penilaian

- **Nilai tugas & kuis** = rata-rata nilai tugas dan kuis. **Nilai ujian** = rata-rata UTS, UAS, dan Ulangan Harian.
  **Nilai akhir** = rata-rata keduanya (bobot 50:50). **KKM = 75** (ubah di `lib/siswa.ts`).
- PG dinilai otomatis (1 poin per soal). Essay dinilai guru 0–100. Skor = total poin / jumlah soal × 100.
  Ujian dengan essay yang belum dinilai belum masuk rekap.
- **Kuis dan ujian hanya bisa dikerjakan sekali.** Soal dikunci setelah ada siswa yang mengerjakan.
- Pengerjaan yang waktunya habis otomatis diselesaikan saat guru/Kurikulum membuka daftar koreksi atau rekap.
- **Mata pelajaran** tersimpan di ujian, kuis, dan tugas. Guru dengan 2 mapel wajib memilihnya saat membuat.
  Data lama tanpa mapel memakai mapel guru; untuk guru 2 mapel, buka Edit dan pilih mapelnya.
- **Semester dihitung dari tanggal** (tanpa data tambahan): Ganjil = Juli–Desember, Genap = Januari–Juni.
  Tugas memakai deadline, ujian/kuis memakai tanggal mulai. Rekap, Excel, dan laporan bisa disaring per semester.
  Laporan Summary Proyek tidak dipisah per semester.

## Tampilan (Desain)

Tema gelap bernuansa Persona 4 yang dibuat halus: kuning emas di atas hitam hangat, dengan aksen oranye tipis.
- Semua warna ada di variabel CSS `app/globals.css` (`--accent`, `--accent2`, dst). Ganti di sana untuk mengubah warna seluruh aplikasi.
- Kelas desain bersama: `lms-card`, `lms-card-hl`, `lms-topbar`, `lms-sidebar`, `lms-avatar`, `lms-role-badge`, `lms-hero`,
  `lms-shell`, serta tombol `btn-accent`, `btn-accent-solid-sm`, `btn-danger-solid` (bentuk jajar genjang).
- Judul memakai huruf tebal miring (`font-display` = Arial Black, tanpa unduhan font).
- Halaman login menampilkan kotak 5 role: Admin, Guru, Siswa, Kurikulum, Kepsek (daftarnya ada di `ROLES` pada `app/login/page.tsx`).
- Foto profil bawaan: `public/avatar-admin.svg`.

## File Upload

File (lampiran materi/tugas/proyek, jawaban siswa) dan laporan Excel disimpan di MongoDB (GridFS),
sehingga jalan juga di Vercel. File hanya bisa dibuka setelah login; siswa tidak bisa membuka tugas
siswa lain. Batas ukuran 4 MB (Vercel membatasi request 4,5 MB).

File lama di komputer (`storage/`, `public/uploads`) dipindahkan sekali dengan `npm run migrate:berkas`.

## Keamanan

- Login dibatasi: 5 kali gagal dalam 15 menit memblokir sementara username itu (`lib/authOptions.ts`).
- Middleware membatasi `/admin`, `/guru`, `/siswa`, `/kurikulum`, `/kepsek` sesuai role.
- Jangan membagikan `.env.local` (berisi password database dan secret). Ganti bila pernah terbagikan.

## Cuaca di sidebar (opsional)

Data dari Open-Meteo tanpa API key. Lokasi bawaan Depok; ubah lewat `.env.local`:
```
WEATHER_LAT=-6.4025
WEATHER_LON=106.7942
WEATHER_NAME=Depok
```

## Yang Belum Ada

- Lupa password mandiri (reset lewat admin).
- Remedial / pengerjaan ulang kuis (sengaja tidak ada).
- Penutupan pengerjaan terjadwal di server (saat ini ditutup ketika halaman terkait dibuka).
- Tutup semester / kenaikan kelas.
- Tes otomatis.
