"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { deleteInquiry, INQUIRY_STATUSES, updateInquiry } from "@/lib/store";

export type InquiryActionState = { status: "idle" | "saved" | "error"; message?: string };

const updateSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(INQUIRY_STATUSES),
  notes: z.string().max(4000, "Notes must be 4,000 characters or fewer"),
});

const idSchema = z.string().uuid();

export async function saveInquiry(
  _previous: InquiryActionState,
  formData: FormData,
): Promise<InquiryActionState> {
  await requireAdmin();
  const parsed = updateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the form and try again." };
  }
  const updated = await updateInquiry(parsed.data.id, {
    status: parsed.data.status,
    notes: parsed.data.notes,
  });
  if (!updated) return { status: "error", message: "This inquiry no longer exists." };
  revalidatePath("/admin", "layout");
  return { status: "saved", message: "Inquiry updated." };
}

export async function removeInquiry(formData: FormData) {
  await requireAdmin();
  const parsed = idSchema.safeParse(formData.get("id"));
  if (!parsed.success) return;
  await deleteInquiry(parsed.data);
  revalidatePath("/admin", "layout");
  redirect("/admin/inquiries");
}
