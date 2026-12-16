import { NextResponse } from "next/server";

// Cache 10 menit supaya tidak memanggil layanan cuaca di setiap permintaan.
export const revalidate = 600;

// Lokasi bisa diubah lewat .env.local (opsional):
//   WEATHER_LAT=-6.4025
//   WEATHER_LON=106.7942
//   WEATHER_NAME=Depok
const LAT = process.env.WEATHER_LAT || "-6.4025";
const LON = process.env.WEATHER_LON || "106.7942";
const NAMA = process.env.WEATHER_NAME || "Depok";

export async function GET() {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LON}` +
      `&current=temperature_2m,weather_code,is_day&timezone=auto`;

    const res = await fetch(url, { next: { revalidate: 600 } });
    if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);

    const data = await res.json();
    const c = data?.current;
    if (!c) throw new Error("Data cuaca kosong");

    return NextResponse.json({
      suhu: Math.round(c.temperature_2m),
      kode: c.weather_code,
      siang: c.is_day === 1,
      lokasi: NAMA,
    });
  } catch {
    return NextResponse.json({ message: "Cuaca tidak tersedia" }, { status: 502 });
  }
}
