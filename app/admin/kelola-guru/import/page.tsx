import ImportExcel from "@/components/admin/ImportExcel";

export default function ImportGuruPage() {
  return (
    <ImportExcel
      title="Import Data Guru"
      noun="guru"
      apiBase="/api/admin/guru/import"
      backHref="/admin/kelola-guru"
      backLabel="Lihat Daftar Guru"
      columns={[
        { key: "name", label: "Nama" },
        { key: "username", label: "Username" },
        { key: "password", label: "Password", mask: true },
        { key: "mataPelajaran", label: "Mata Pelajaran" },
      ]}
      instructions={[
        "Unduh template, lalu isi data guru (kolom: Nama, Username, Password, Mata Pelajaran, Email opsional).",
        <>Kolom <b className="text-gray-200">Mata Pelajaran</b> wajib diisi karena dipakai untuk menampilkan mapel di tugas dan ujian siswa.</>,
        "Upload file .xlsx, periksa pratinjau, lalu klik Import.",
      ]}
    />
  );
}
