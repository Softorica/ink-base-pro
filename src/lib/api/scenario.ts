import type { ApiErrorBody } from "@/schemas/common";

export const MOCK_SCENARIOS = ["normal", "slow", "error"] as const;

export type MockScenario = (typeof MOCK_SCENARIOS)[number];

const LATENCY_MS: Record<MockScenario, number> = {
  normal: 280,
  slow: 1400,
  error: 280,
};

export function isMockScenario(value: string): value is MockScenario {
  return MOCK_SCENARIOS.some((scenario) => scenario === value);
}

export function latencyFor(scenario: MockScenario) {
  return LATENCY_MS[scenario];
}

export function scenarioError(): ApiErrorBody {
  return {
    code: "MOCK_ERROR",
    message: "The mock API is set to the error scenario.",
    fields: {},
  };
}
