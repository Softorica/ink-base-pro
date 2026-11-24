import { z } from "zod";

export const EMBED_THEMES = ["dark", "light"] as const;
export const EMBED_SIZES = ["compact", "standard"] as const;

export const embedSettingsSchema = z.object({
  id: z.string().min(1),
  organizationId: z.string().min(1),
  theme: z.enum(EMBED_THEMES),
  size: z.enum(EMBED_SIZES),
  origin: z.string(),
  branchId: z.string(),
});

export type EmbedSettings = z.infer<typeof embedSettingsSchema>;

export function originIssue(value: string) {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "origin" as const;
  }
  const https = url.protocol === "https:";
  const host = url.hostname.length > 0 && !url.hostname.includes("*");
  const clean = !url.username && !url.password && url.pathname === "/" && !url.search && !url.hash;
  return https && host && clean && value === url.origin ? null : ("origin" as const);
}
