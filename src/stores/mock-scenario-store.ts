import { create } from "zustand";

import {
  isMockScenario,
  type MockScenario,
} from "@/lib/api/scenario";

function initialScenario(): MockScenario {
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
  setScenario: (scenario) => set({ scenario }),
}));

export function getMockScenario() {
  return useMockScenarioStore.getState().scenario;
}
