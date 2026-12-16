import { auditable } from "@/lib/audit";
import { guruEntity } from "@/lib/import/guru";
import { templateHandler } from "@/lib/import/routes";

export const GET = auditable(templateHandler(guruEntity));
