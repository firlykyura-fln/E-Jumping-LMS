import { auditable } from "@/lib/audit";
import { siswaEntity } from "@/lib/import/siswa";
import { previewHandler } from "@/lib/import/routes";

export const POST = auditable(previewHandler(siswaEntity));
