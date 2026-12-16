"use client";

import { useEffect, useState, FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import Topbar from "@/components/Topbar";

export default function EditAdminPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/admin/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setName(data.name || "");
        setUsername(data.username || "");
      });
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch(`/api/admin/admin/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, username, password }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.message || "Gagal memperbarui admin");
      return;
    }

    router.push("/admin/kelola-admin");
  }

  return (
    <div>
      <Topbar title="Edit Data Admin" />
      <div className="p-8 flex justify-center">
        <div className="lms-card max-w-md w-full p-8">
          <p className="lms-panel-title mb-7">Form Perubahan Data Admin</p>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label className="lms-label">Nama Lengkap Admin</label>
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="lms-input"
              />
            </div>

            <div>
              <label className="lms-label">Username</label>
              <input
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="lms-input"
                autoComplete="off"
              />
            </div>

            <div>
              <label className="lms-label">Password Baru (opsional)</label>
              <input
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Kosongkan jika tidak diganti"
                className="lms-input"
                autoComplete="new-password"
              />
            </div>

            {error && <p className="text-danger text-xs">{error}</p>}

            <div className="flex gap-3 pt-2 justify-end">
              <button
                type="button"
                onClick={() => router.push("/admin/kelola-admin")}
                className="btn-outline-danger"
              >
                Batal Perubahan
              </button>
              <button type="submit" disabled={loading} className="btn-accent">
                {loading ? "Menyimpan..." : "Simpan Perubahan"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
