// Migrasi sekali jalan: ubah teks "mataPelajaran" milik guru menjadi data Mata Pelajaran
// (koleksi subjects) dan hubungkan lewat field `mapel`.  Aman dijalankan berulang.
//   npm run migrate:mapel
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI belum diset di .env.local");
  process.exit(1);
}

const users = () => mongoose.connection.collection("users");
const subjects = () => mongoose.connection.collection("subjects");

async function main() {
  await mongoose.connect(MONGODB_URI);
  const gurus = await users()
    .find({ role: "guru", $or: [{ mapel: { $exists: false } }, { mapel: { $size: 0 } }] })
    .toArray();

  let dihubungkan = 0;
  let dibuat = 0;
  for (const g of gurus) {
    const teks = String(g.mataPelajaran || "").trim();
    if (!teks) continue;
    // Maksimal 2 mapel per guru; kelebihannya dilewati agar admin memutuskan sendiri
    const daftar = [...new Set(teks.split(/[,;/|]/).map((t) => t.trim()).filter(Boolean))].slice(0, 2);
    const ids = [];
    for (const nama of daftar) {
      const esc = nama.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      let s = await subjects().findOne({ nama: new RegExp(`^${esc}$`, "i") });
      if (!s) {
        const r = await subjects().insertOne({
          nama, kode: "", deskripsi: "", createdAt: new Date(), updatedAt: new Date(),
        });
        s = { _id: r.insertedId };
        dibuat++;
      }
      ids.push(s._id);
    }
    await users().updateOne({ _id: g._id }, { $set: { mapel: ids } });
    dihubungkan++;
  }

  console.log(`Selesai: ${dihubungkan} guru dihubungkan, ${dibuat} mata pelajaran baru dibuat.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
