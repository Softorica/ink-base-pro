import { notFound } from "next/navigation";

import { DesignGallery } from "@/features/design-system/gallery-screen";

export default function DesignPage() {
  if (process.env.NEXT_PUBLIC_MOCK_TOOLS !== "1") notFound();
  return <DesignGallery />;
}
