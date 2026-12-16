import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";

/**
 * Penyimpanan file di MongoDB (GridFS), supaya jalan di hosting serverless seperti Vercel.
 * "uploads" = lampiran (dibuka lewat /api/files), "laporan" = laporan Excel (khusus Kepala Sekolah).
 */
export type Wadah = "uploads" | "laporan";

async function bucket(wadah: Wadah) {
  await connectDB();
  return new mongoose.mongo.GridFSBucket(mongoose.connection.db!, { bucketName: wadah });
}

export async function simpanBerkas(wadah: Wadah, nama: string, isi: Buffer) {
  const b = await bucket(wadah);
  await new Promise<void>((resolve, reject) => {
    const tulis = b.openUploadStream(nama);
    tulis.on("error", reject);
    tulis.on("finish", () => resolve());
    tulis.end(isi);
  });
}

async function cari(wadah: Wadah, nama: string) {
  const b = await bucket(wadah);
  const [data] = await b.find({ filename: nama }).limit(1).toArray();
  return { b, data };
}

/** Ukuran file dalam byte, atau null bila tidak ada. */
export async function ukuranBerkas(wadah: Wadah, nama: string): Promise<number | null> {
  const { data } = await cari(wadah, nama);
  return data ? data.length : null;
}

/** Isi file, atau null bila tidak ada. */
export async function bacaBerkas(wadah: Wadah, nama: string): Promise<Buffer | null> {
  const { b, data } = await cari(wadah, nama);
  if (!data) return null;
  return new Promise<Buffer>((resolve, reject) => {
    const potongan: Buffer[] = [];
    const baca = b.openDownloadStream(data._id);
    baca.on("data", (c: Buffer) => potongan.push(c));
    baca.on("error", reject);
    baca.on("end", () => resolve(Buffer.concat(potongan)));
  });
}
