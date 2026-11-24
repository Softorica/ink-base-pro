import type { EmbedSettings } from "@/schemas/embed";

const HEIGHT = { compact: 480, standard: 720 } as const;

export function embedSnippet(origin: string, slug: string, settings: Pick<EmbedSettings, "theme" | "size" | "origin" | "branchId">) {
  const page = new URL(`/public/studios/${slug}`, origin);
  page.searchParams.set("theme", settings.theme);
  if (settings.branchId) {
    page.searchParams.set("branch", settings.branchId);
  }
  const allowed = settings.origin.replaceAll('"', "");
  const height = HEIGHT[settings.size];
  return `<iframe title="Book this studio" src="${page.href}" width="100%" height="${height}" sandbox="allow-scripts allow-forms allow-popups" referrerpolicy="strict-origin" data-allowed-origin="${allowed}" style="border:0"></iframe>`;
}
