import { z } from "zod";

import { apiRequest } from "@/lib/api/client";
import { portfolioItemSchema, profileInputSchema, type ProfileInput } from "@/schemas/onboarding";

const savedSchema = z.object({ profile: profileInputSchema });

export function fetchPortfolio() {
  return apiRequest<unknown>("/portfolio").then((result) => savedSchema.parse(result.data).profile);
}

export function savePortfolio(portfolio: ProfileInput["portfolio"]) {
  const body = { portfolio: z.array(portfolioItemSchema).parse(portfolio) };
  return apiRequest<unknown>("/portfolio", { method: "POST", body }).then((result) => savedSchema.parse(result.data).profile);
}
