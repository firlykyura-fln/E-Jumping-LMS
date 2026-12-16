import { auditable } from "@/lib/audit";
import { guruEntity } from "@/lib/import/guru";
import { previewHandler } from "@/lib/import/routes";

export const POST = auditable(previewHandler(guruEntity));
