import { z } from "zod";

import { emptyDraft, onboardingDraftSchema, type OnboardingDraft } from "@/schemas/onboarding";

const MEMORY = "__inkbaseOnboarding";
export const DRAFT_STORAGE_KEY = "inkbase-onboarding-drafts";
const STORAGE = DRAFT_STORAGE_KEY;

type Memory = { drafts: Record<string, OnboardingDraft> };

function readStorage() {
  if (typeof window === "undefined") {
    return {};
  }
  const raw = window.sessionStorage.getItem(STORAGE);
  if (!raw) {
    return {};
  }
  try {
    const parsed = z.record(z.string(), onboardingDraftSchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : {};
  } catch {
    return {};
  }
}

function memory(): Memory {
  const scope = globalThis as typeof globalThis & { [MEMORY]?: Memory };
  if (!scope[MEMORY]) {
    scope[MEMORY] = { drafts: readStorage() };
  }
  return scope[MEMORY];
}

function persist(drafts: Record<string, OnboardingDraft>) {
  if (typeof window === "undefined") {
    return;
  }
  window.sessionStorage.setItem(STORAGE, JSON.stringify(drafts));
}

export function readDraft(userId: string) {
  const drafts = memory().drafts;
  return drafts[userId] ?? emptyDraft(userId);
}

export function writeDraft(draft: OnboardingDraft) {
  const drafts = memory().drafts;
  drafts[draft.userId] = draft;
  persist(drafts);
  return draft;
}

export function takenSlugs(userId: string) {
  const taken = new Set(["northline-ink", "harbor-and-co"]);
  for (const draft of Object.values(memory().drafts)) {
    if (draft.userId !== userId && draft.profile?.slug) {
      taken.add(draft.profile.slug);
    }
  }
  return taken;
}
