import { z } from "zod";

import { imageMetaSchema } from "@/schemas/onboarding";

export const publicStudioSchema = z.object({
  slug: z.string(),
  name: z.string(),
  bio: z.string(),
  published: z.boolean(),
  instagram: z.string(),
  website: z.string(),
  logo: imageMetaSchema.nullable(),
  photos: z.array(imageMetaSchema),
  branches: z.array(z.object({ id: z.string(), name: z.string(), location: z.string() })),
  services: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      durationMinutes: z.number().int(),
      priceLabel: z.string(),
    }),
  ),
  portfolio: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      category: z.string(),
      gallery: z.string(),
      coverUrl: z.string(),
      coverName: z.string(),
    }),
  ),
  artists: z.array(z.object({ id: z.string(), name: z.string(), branchId: z.string() })),
});

export type PublicStudioView = z.infer<typeof publicStudioSchema>;
