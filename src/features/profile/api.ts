import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { profileInputSchema, type ProfileInput } from "@/schemas/onboarding";
import { profileViewSchema, type ProfileView } from "@/schemas/studio-profile";

const savedProfileSchema = z.object({ profile: profileInputSchema });

export function fetchProfile() {
  return apiRequest<ProfileView>("/profile").then((result) => profileViewSchema.parse(result.data));
}

export function saveProfile(input: ProfileInput) {
  return apiRequest<unknown>("/profile", { method: "POST", body: input }).then((result) => savedProfileSchema.parse(result.data).profile);
}
