import { formatMinor } from "@/lib/money";
import { artistsFor } from "@/mocks/booking-access";
import { db } from "@/mocks/db";
import type { ProfileInput } from "@/schemas/onboarding";
import { publicStudioSchema, type PublicStudioView } from "@/schemas/public-studio";

export function publicPreview(organizationId: string, profile: ProfileInput): PublicStudioView {
  const organization = db.organizations.find((item) => item.id === organizationId);
  const branches = db.branches.filter((item) => item.organizationId === organizationId);
  const artists = branches
    .flatMap((branch) => artistsFor(branch).map((artist) => ({ ...artist, branchId: branch.id })))
    .filter((artist, index, list) => list.findIndex((item) => item.id === artist.id && item.branchId === artist.branchId) === index);
  return publicStudioSchema.parse({
    slug: profile.slug,
    name: profile.title || organization?.displayName || "Studio",
    bio: profile.bio,
    published: profile.published,
    instagram: profile.instagram,
    website: profile.website,
    logo: profile.logo,
    photos: profile.photos,
    branches: branches.map((branch) => ({
      id: branch.id,
      name: branch.name,
      location: `${branch.name}, ${branch.address.city}`,
    })),
    services: db.services
      .filter((item) => item.organizationId === organizationId && item.visibility === "published")
      .map((item) => ({
        id: item.id,
        name: item.name,
        durationMinutes: item.durationMinutes,
        priceLabel: formatMinor(item.price.amountMinor, item.price.currency),
      })),
    portfolio: profile.portfolio.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      gallery: item.gallery,
      coverUrl: item.coverUrl,
      coverName: item.coverName,
    })),
    artists,
  });
}
