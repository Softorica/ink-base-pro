import { create } from "zustand";

import {
  isMockScenario,
  type MockScenario,
} from "@/lib/api/scenario";

export const SCENARIO_STORAGE_KEY = "inkbase-mock-scenario";

function initialScenario(): MockScenario {
  if (typeof window !== "undefined") {
    const stored = window.sessionStorage.getItem(SCENARIO_STORAGE_KEY);
    if (stored && isMockScenario(stored)) {
      return stored;
    }
  }
  const configured = process.env.NEXT_PUBLIC_MOCK_SCENARIO;
  if (configured && isMockScenario(configured)) {
    return configured;
  }
  return "normal";
}

type MockScenarioState = {
  scenario: MockScenario;
  setScenario: (scenario: MockScenario) => void;
};

export const useMockScenarioStore = create<MockScenarioState>((set) => ({
  scenario: initialScenario(),
  setScenario: (scenario) => {
    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(SCENARIO_STORAGE_KEY, scenario);
    }
    set({ scenario });
  },
}));

export function getMockScenario() {
  return useMockScenarioStore.getState().scenario;
}
