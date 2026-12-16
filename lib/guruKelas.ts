// Kelas yang boleh diakses seorang guru:
// - sebagai wali kelas (mengurus data siswa), atau
// - sebagai guru pengajar (memberi tugas, ujian, proyek, materi, dan nilai).
export function filterKelasGuru(guruId: string) {
  return { $or: [{ waliKelas: guruId }, { guruPengajar: guruId }] };
}
