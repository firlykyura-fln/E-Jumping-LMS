import { auditable } from "@/lib/audit";
import { guruEntity } from "@/lib/import/guru";
import { importHandler } from "@/lib/import/routes";

export const POST = auditable(importHandler(guruEntity));
