import { apiRequest, ApiError } from "@/lib/api/client";
import { publicStudioSchema, type PublicStudioView } from "@/schemas/public-studio";

export async function fetchPublicStudio(slug: string): Promise<PublicStudioView | null> {
  try {
    const result = await apiRequest<unknown>(`/public/studios/${encodeURIComponent(slug)}`);
    return publicStudioSchema.parse(result.data);
  } catch (error) {
    if (error instanceof ApiError && error.code === "NOT_FOUND") {
      return null;
    }
    throw error;
  }
}
