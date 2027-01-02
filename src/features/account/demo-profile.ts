import { themeStorageKey } from "../../config/theme";
import { z } from "zod";

const addressSchema = z.object({
  id: z.string().min(1).max(64),
  label: z.string().trim().min(1).max(50),
  address: z.string().trim().min(5).max(500),
});
const profileSchema = z.object({
  name: z.string().trim().max(100),
  email: z.string().trim().max(200).refine((v) => !v || z.email().safeParse(v).success),
  addresses: z.array(addressSchema).max(10),
  primaryAddress: z.string().max(64),
});
export type DemoProfile = z.infer<typeof profileSchema>;
export type DemoAddress = z.infer<typeof addressSchema>;
export const emptyProfile: DemoProfile = { name: "", email: "", addresses: [], primaryAddress: "" };
export const profileKey = (phone: string) => themeStorageKey("poodvin-demo-profile-v1") + ":" + phone;
export function validateProfile(value: unknown): DemoProfile | undefined {
  const parsed = profileSchema.safeParse(value);
  if (!parsed.success) return undefined;
  const p = parsed.data;
  if (new Set(p.addresses.map((a) => a.id)).size !== p.addresses.length) return undefined;
  return { ...p, primaryAddress: p.addresses.some((a) => a.id === p.primaryAddress)
    ? p.primaryAddress : (p.addresses[0]?.id ?? "") };
}
export function restoreProfile(raw: string | null): DemoProfile {
  if (!raw || raw.length > 16000) return emptyProfile;
  try { return validateProfile(JSON.parse(raw)) ?? emptyProfile; }
  catch { return emptyProfile; }
}
