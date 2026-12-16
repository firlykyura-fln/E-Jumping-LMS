// Sekali jalan: salin file lama dari disk ke database (GridFS). Aman dijalankan berulang.
//   npm run migrate:berkas
import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
import { readdir, readFile } from "fs/promises";
import path from "path";
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("MONGODB_URI belum diset di .env.local");
  process.exit(1);
}

const SUMBER = [
  ["uploads", "storage/uploads"],
  ["uploads", "public/uploads"],
  ["laporan", "storage/laporan"],
];

async function main() {
  await mongoose.connect(MONGODB_URI);
  let disalin = 0;
  for (const [wadah, folder] of SUMBER) {
    const daftar = await readdir(folder, { withFileTypes: true }).catch(() => []);
    const bucket = new mongoose.mongo.GridFSBucket(mongoose.connection.db, { bucketName: wadah });
    for (const f of daftar) {
      if (!f.isFile() || f.name.startsWith(".")) continue;
      if ((await bucket.find({ filename: f.name }).limit(1).toArray()).length) continue;
      const isi = await readFile(path.join(folder, f.name));
      await new Promise((resolve, reject) => {
        const tulis = bucket.openUploadStream(f.name);
        tulis.on("error", reject);
        tulis.on("finish", resolve);
        tulis.end(isi);
      });
      console.log("disalin:", path.join(folder, f.name));
      disalin++;
    }
  }
  console.log(`Selesai. ${disalin} file disalin ke database.`);
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
