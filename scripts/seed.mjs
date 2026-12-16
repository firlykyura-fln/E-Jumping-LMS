import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("MONGODB_URI belum diset di .env.local");
  process.exit(1);
}

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    email: String,
    password: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ["admin", "guru", "siswa", "petugas"], required: true },
    mataPelajaran: String,
    mapel: [{ type: mongoose.Schema.Types.ObjectId, ref: "Subject" }],
    maxKelas: Number,
    jabatan: String,
    kelas: { type: mongoose.Schema.Types.ObjectId, ref: "Kelas", default: null },
  },
  { timestamps: true }
);

const KelasSchema = new mongoose.Schema(
  {
    namaKelas: { type: String, required: true },
    waliKelas: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    guruPengajar: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    tahunAjaran: { type: String, default: "" },
    kapasitas: { type: Number, default: 36 },
  },
  { timestamps: true }
);

const SubjectSchema = new mongoose.Schema(
  {
    nama: { type: String, required: true, trim: true },
    kode: { type: String, trim: true },
    deskripsi: { type: String, default: "" },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Kelas = mongoose.models.Kelas || mongoose.model("Kelas", KelasSchema);
const Subject = mongoose.models.Subject || mongoose.model("Subject", SubjectSchema);

async function main() {
  await mongoose.connect(MONGODB_URI);
  console.log("Terhubung ke MongoDB...");

  // 1. Akun admin
  const existingAdmin = await User.findOne({ username: "admin" });
  if (existingAdmin) {
    console.log("Akun admin 'admin' sudah ada, dilewati.");
  } else {
    await User.create({
      username: "admin",
      email: "admin@sekolah.sch.id",
      password: await bcrypt.hash("admin123", 10),
      name: "Admin Utama",
      role: "admin",
    });
    console.log("Berhasil membuat akun admin -> username: admin | password: admin123");
  }

  // 2. Akun guru contoh
  let guru = await User.findOne({ username: "guru" });
  if (guru) {
    console.log("Akun guru 'guru' sudah ada, dilewati.");
  } else {
    let mtk = await Subject.findOne({ nama: "Matematika" });
    if (!mtk) mtk = await Subject.create({ nama: "Matematika", kode: "MTK" });
    guru = await User.create({
      username: "guru",
      email: "guru@sekolah.sch.id",
      password: await bcrypt.hash("guru123", 10),
      name: "Pak Igor",
      role: "guru",
      mataPelajaran: "Matematika",
      mapel: [mtk._id],
      maxKelas: 6,
    });
    console.log("Berhasil membuat akun guru -> username: guru | password: guru123");
  }

  // 3. Kelas contoh, diwalikan oleh guru di atas
  const existingKelas = await Kelas.findOne({ namaKelas: "XII IPA 1" });
  if (existingKelas) {
    console.log("Kelas contoh 'XII IPA 1' sudah ada, dilewati.");
  } else {
    await Kelas.create({
      namaKelas: "XII IPA 1",
      waliKelas: guru._id,
      tahunAjaran: "2025/2026",
    });
    console.log("Berhasil membuat kelas contoh: XII IPA 1 (wali: Pak Igor)");
  }

  // 4. Beberapa akun siswa contoh di kelas itu
  const kelasXIIPA1 = await Kelas.findOne({ namaKelas: "XII IPA 1" });
  const siswaContoh = [
    { username: "siswa1", name: "Andi Saputra" },
    { username: "siswa2", name: "Rendi Setiawan" },
    { username: "siswa3", name: "Citra Lestari" },
  ];

  for (const s of siswaContoh) {
    const ada = await User.findOne({ username: s.username });
    if (!ada) {
      await User.create({
        username: s.username,
        password: await bcrypt.hash("siswa123", 10),
        name: s.name,
        role: "siswa",
        kelas: kelasXIIPA1._id,
      });
      console.log(`Berhasil membuat siswa contoh -> username: ${s.username} | password: siswa123`);
    }
  }

  // 5. Akun petugas contoh (Kurikulum dan Kepala Sekolah)
  const petugasContoh = [
    { username: "kurikulum", name: "Pak Dojima", jabatan: "Kurikulum" },
    { username: "kepsek", name: "Pak Adachi", jabatan: "Kepala Sekolah" },
  ];

  for (const p of petugasContoh) {
    const ada = await User.findOne({ username: p.username });
    if (ada) {
      console.log(`Akun petugas '${p.username}' sudah ada, dilewati.`);
      continue;
    }
    await User.create({
      username: p.username,
      password: await bcrypt.hash("petugas123", 10),
      name: p.name,
      role: "petugas",
      jabatan: p.jabatan,
    });
    console.log(`Berhasil membuat petugas ${p.jabatan} -> username: ${p.username} | password: petugas123`);
  }

  await mongoose.disconnect();
  console.log("Seed selesai.");
  process.exit(0);
}

main().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});
