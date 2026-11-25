import { z } from "zod";

import { profileInputSchema, type ProfileInput } from "@/schemas/onboarding";
import { publicStudioSchema } from "@/schemas/public-studio";

export const studioProfileSchema = profileInputSchema.extend({
  id: z.string().min(1),
  organizationId: z.string().min(1),
});

export type StudioProfile = z.infer<typeof studioProfileSchema>;

export function toProfileInput(record: StudioProfile): ProfileInput {
  return profileInputSchema.parse(record);
}

export const profileViewSchema = z.object({
  profile: profileInputSchema,
  services: z.array(z.object({ id: z.string(), name: z.string() })),
  artists: z.array(z.object({ id: z.string(), name: z.string() })),
  preview: publicStudioSchema,
});

export type ProfileView = z.infer<typeof profileViewSchema>;
