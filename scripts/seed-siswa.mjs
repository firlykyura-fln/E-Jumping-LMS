// Membuat akun siswa contoh dan memasukkannya ke kelas "XII IPA 1".
// Jalankan: npm run seed:siswa   (pastikan `npm run seed` sudah pernah dijalankan)
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI belum diset di .env.local");
  process.exit(1);
}

const User = mongoose.models.User || mongoose.model(
  "User",
  new mongoose.Schema(
    {
      username: String, email: String, password: String, name: String, role: String,
      mataPelajaran: String, jabatan: String,
      kelas: { type: mongoose.Schema.Types.ObjectId, ref: "Kelas", default: null },
    },
    { timestamps: true }
  )
);
const Kelas = mongoose.models.Kelas || mongoose.model(
  "Kelas",
  new mongoose.Schema({ namaKelas: String, waliKelas: mongoose.Schema.Types.ObjectId, tahunAjaran: String }, { timestamps: true })
);

await mongoose.connect(MONGODB_URI);
const kelas = await Kelas.findOne({ namaKelas: "XII IPA 1" });
if (!kelas) {
  console.error("Kelas 'XII IPA 1' belum ada. Jalankan `npm run seed` dulu.");
  process.exit(1);
}

const existing = await User.findOne({ username: "siswa" });
if (existing) {
  console.log("Akun siswa 'siswa' sudah ada, dilewati.");
} else {
  await User.create({
    username: "siswa",
    email: "siswa@sekolah.sch.id",
    password: await bcrypt.hash("siswa123", 10),
    name: "Yu Narukami",
    role: "siswa",
    kelas: kelas._id,
  });
  console.log("Berhasil membuat akun siswa -> username: siswa | password: siswa123");
}
await mongoose.disconnect();
