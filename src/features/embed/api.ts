import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { embedSettingsSchema, type EmbedSettings } from "@/schemas/embed";
import { publicStudioSchema, type PublicStudioView } from "@/schemas/public-studio";

const embedViewSchema = z.object({
  settings: embedSettingsSchema,
  view: publicStudioSchema,
  branches: publicStudioSchema.shape.branches,
});

export type EmbedView = {
  settings: EmbedSettings;
  view: PublicStudioView;
  branches: PublicStudioView["branches"];
};

export function fetchEmbed() {
  return apiRequest<unknown>("/embed").then((result) => embedViewSchema.parse(result.data));
}

export function saveEmbed(input: Pick<EmbedSettings, "theme" | "size" | "origin" | "branchId">) {
  return apiRequest<unknown>("/embed", { method: "POST", body: input }).then((result) => embedViewSchema.parse(result.data));
}
