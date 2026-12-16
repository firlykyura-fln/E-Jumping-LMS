import { auditable } from "@/lib/audit";
import { kelasEntity } from "@/lib/import/kelas";
import { previewHandler } from "@/lib/import/routes";

export const POST = auditable(previewHandler(kelasEntity));
