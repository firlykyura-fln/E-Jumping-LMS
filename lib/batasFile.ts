/** Batas ukuran unggahan. Vercel menolak request di atas 4,5 MB, jadi dibatasi 4 MB. */
export const MAX_UPLOAD_MB = 4;
export const MAX_UPLOAD_BYTES = MAX_UPLOAD_MB * 1024 * 1024;
