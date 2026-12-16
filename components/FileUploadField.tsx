"use client";

import { useRef, useState } from "react";
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_MB } from "@/lib/batasFile";

interface FileUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
  placeholder?: string;
}

export default function FileUploadField({
  label,
  value,
  onChange,
  accept,
  placeholder = "Belum ada file dipilih",
}: FileUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(`Ukuran file maksimal ${MAX_UPLOAD_MB} MB`);
      e.target.value = "";
      return;
    }
    setUploading(true);
    setFileName(file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.message || "Gagal mengupload file");
        setFileName("");
        return;
      }

      const data = await res.json();
      onChange(data.url);
    } catch {
      setError("Gagal mengupload file. Coba lagi.");
      setFileName("");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  const displayName = fileName || (value ? value.split("/").pop() : "");

  return (
    <div>
      <label className="lms-label">{label}</label>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="btn-accent-solid-sm whitespace-nowrap disabled:opacity-50"
        >
          {uploading ? "Mengupload..." : "Pilih File"}
        </button>
        <span className="text-xs text-gray-400 truncate">
          {displayName || placeholder}
        </span>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />
      {error && <p className="text-danger text-xs mt-1">{error}</p>}
    </div>
  );
}