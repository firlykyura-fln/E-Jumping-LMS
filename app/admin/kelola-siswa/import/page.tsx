import ImportExcel from "@/components/admin/ImportExcel";

export default function ImportSiswaPage() {
  return (
    <ImportExcel
      title="Import Data Siswa"
      noun="siswa"
      apiBase="/api/admin/siswa/import"
      backHref="/admin/kelola-siswa"
      backLabel="Lihat Daftar Siswa"
      columns={[
        { key: "name", label: "Nama" },
        { key: "username", label: "Username" },
        { key: "password", label: "Password", mask: true },
        { key: "kelas", label: "Kelas" },
      ]}
      instructions={[
        "Unduh template, lalu isi data siswa (kolom: Nama, Username, Password, Kelas, Email opsional).",
        <>Kolom <b className="text-gray-200">Kelas</b> harus sama persis dengan nama kelas yang sudah dibuat (lihat sheet &quot;Daftar Kelas&quot;).</>,
        "Upload file .xlsx, periksa pratinjau, lalu klik Import.",
      ]}
    />
  );
}
