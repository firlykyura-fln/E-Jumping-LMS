import { auditable } from "@/lib/audit";
import { kelasEntity } from "@/lib/import/kelas";
import { importHandler } from "@/lib/import/routes";

export const POST = auditable(importHandler(kelasEntity));
