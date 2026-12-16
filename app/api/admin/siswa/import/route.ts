import { auditable } from "@/lib/audit";
import { siswaEntity } from "@/lib/import/siswa";
import { importHandler } from "@/lib/import/routes";

export const POST = auditable(importHandler(siswaEntity));
