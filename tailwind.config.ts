import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      // Warna memakai CSS variable (lihat app/globals.css) supaya bisa ganti
      // tema gelap bernuansa Persona 4: kuning emas di atas hitam hangat.
      colors: {
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          dark: "rgb(var(--accent-dark) / <alpha-value>)",
        },
        // Oranye pendamping (dipakai tipis-tipis sebagai pasangan kuning emas)
        accent2: "rgb(var(--accent2) / <alpha-value>)",
        bgmain: "rgb(var(--bgmain) / <alpha-value>)",
        panel: "rgb(var(--panel) / <alpha-value>)",
        panel2: "rgb(var(--panel2) / <alpha-value>)",
        border1: "rgb(var(--border1) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        ink: "rgb(var(--ink) / <alpha-value>)",
        gray: {
          100: "rgb(var(--gray-100) / <alpha-value>)",
          200: "rgb(var(--gray-200) / <alpha-value>)",
          300: "rgb(var(--gray-300) / <alpha-value>)",
          400: "rgb(var(--gray-400) / <alpha-value>)",
          500: "rgb(var(--gray-500) / <alpha-value>)",
          600: "rgb(var(--gray-600) / <alpha-value>)",
        },
      },
      // Kuning terang dipakai untuk isian (bg/border), tapi sebagai warna teks
      // di mode terang harus lebih gelap agar terbaca.
      textColor: {
        accent: "rgb(var(--accent-ink) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["Arial", "Helvetica", "sans-serif"],
        // Huruf tebal miring untuk judul (tanpa unduhan font, aman offline)
        display: ['"Arial Black"', '"Helvetica Neue"', "Arial", "sans-serif"],
      },
      // Sudut lebih tegas (gaya panel Persona 4 yang kotak/miring)
      borderRadius: {
        sm: "1px",
        DEFAULT: "2px",
        md: "3px",
        lg: "4px",
      },
    },
  },
  plugins: [],
};
export default config;
