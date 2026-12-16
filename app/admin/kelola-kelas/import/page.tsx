import ImportExcel from "@/components/admin/ImportExcel";

export default function ImportKelasPage() {
  return (
    <ImportExcel
      title="Import Data Kelas"
      noun="kelas"
      apiBase="/api/admin/kelas/import"
      backHref="/admin/kelola-kelas"
      backLabel="Lihat Daftar Kelas"
      columns={[
        { key: "namaKelas", label: "Nama Kelas" },
        { key: "tahunAjaran", label: "Tahun Ajaran" },
        { key: "wali", label: "Wali Kelas" },
      ]}
      instructions={[
        "Unduh template, lalu isi data kelas (kolom: Nama Kelas, Tahun Ajaran dan Wali Kelas opsional).",
        <>Kolom <b className="text-gray-200">Wali Kelas</b> diisi dengan <b className="text-gray-200">username</b> guru (lihat sheet &quot;Daftar Guru&quot;). Import guru dulu kalau belum ada.</>,
        "Upload file .xlsx, periksa pratinjau, lalu klik Import.",
      ]}
    />
  );
}
