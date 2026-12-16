/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      // Tautan lama /uploads/<file> dialihkan ke /api/files agar wajib login dan
      // tetap tersaji di mode produksi (file yang diunggah setelah build).
      beforeFiles: [{ source: "/uploads/:name", destination: "/api/files/:name" }],
    };
  },
};

export default nextConfig;
