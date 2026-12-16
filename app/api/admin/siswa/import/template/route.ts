import { auditable } from "@/lib/audit";
import { siswaEntity } from "@/lib/import/siswa";
import { templateHandler } from "@/lib/import/routes";

export const GET = auditable(templateHandler(siswaEntity));
