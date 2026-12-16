import { isValidObjectId } from "mongoose";
import User from "@/models/User";

/**
 * Menentukan mata pelajaran untuk ujian/kuis yang dibuat guru.
 * - Bila guru memilih mapel, harus salah satu mapel yang ia ampu.
 * - Bila tidak memilih dan guru hanya mengampu 1 mapel, otomatis dipakai.
 * - Bila guru mengampu 2 mapel, `wajib` = true menuntut guru memilih.
 */
export async function tentukanMapelUjian(
  guruId: string,
  subject: unknown,
  wajib: boolean
): Promise<{ id?: string; error?: string }> {
  const guru: any = await User.findById(guruId).select("mapel");
  const milik: string[] = (guru?.mapel ?? []).map((m: any) => m.toString());

  if (subject) {
    const s = String(subject);
    if (!isValidObjectId(s) || !milik.includes(s)) {
      return { error: "Mata pelajaran harus salah satu mapel yang Anda ampu" };
    }
    return { id: s };
  }
  if (milik.length === 1) return { id: milik[0] };
  if (milik.length > 1 && wajib) return { error: "Pilih mata pelajaran terlebih dahulu" };
  return {};
}
