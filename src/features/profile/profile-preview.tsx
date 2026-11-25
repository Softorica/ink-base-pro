"use client";

import { PublicStudio } from "@/features/public-studio/public-studio";
import type { ProfileInput } from "@/schemas/onboarding";
import type { PublicStudioView } from "@/schemas/public-studio";

export function ProfilePreview({ value, preview }: { value: ProfileInput; preview: PublicStudioView }) {
  const view: PublicStudioView = {
    ...preview,
    slug: value.slug,
    name: value.title || preview.name,
    bio: value.bio,
    published: value.published,
    instagram: value.instagram,
    website: value.website,
    logo: value.logo,
    photos: value.photos,
    portfolio: value.portfolio.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      gallery: item.gallery,
      coverUrl: item.coverUrl,
      coverName: item.coverName,
    })),
  };
  return <PublicStudio view={view} theme="dark" branchId="" />;
}
