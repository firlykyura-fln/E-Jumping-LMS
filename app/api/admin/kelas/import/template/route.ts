import { auditable } from "@/lib/audit";
import { kelasEntity } from "@/lib/import/kelas";
import { templateHandler } from "@/lib/import/routes";

export const GET = auditable(templateHandler(kelasEntity));
