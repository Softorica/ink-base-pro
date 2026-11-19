"use client";

import { useState } from "react";

import { ROLE_IDS, ROLE_LABELS } from "@/lib/constants/roles";
import { MOCK_SCENARIOS } from "@/lib/api/scenario";
import { isRoleId } from "@/lib/permissions";
import { organizations } from "@/lib/session";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function DevToolbar() {
  const [open, setOpen] = useState(false);
  const organizationId = useSessionStore((state) => state.organizationId);
  const role = useSessionStore((state) => state.role);
  const setOrganization = useSessionStore((state) => state.setOrganization);
  const setRole = useSessionStore((state) => state.setRole);
  const scenario = useMockScenarioStore((state) => state.scenario);
  const setScenario = useMockScenarioStore((state) => state.setScenario);

  return (
    <div
      className="fixed right-3 bottom-3 z-40 flex flex-col items-end gap-2"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
    >
      {open ? (
        <div
          id="dev-toolbar-panel"
          className="w-64 rounded-lg border border-border bg-card p-3 text-sm shadow-md"
        >
          <Field label="Organization">
            <select
              className="h-8 rounded-md border border-border bg-card px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={organizationId}
              onChange={(event) => setOrganization(event.target.value)}
            >
              {organizations().map((item) => (
                <option key={item.id} value={item.id}>
                  {item.displayName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Role">
            <select
              className="h-8 rounded-md border border-border bg-card px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={role}
              onChange={(event) => {
                if (isRoleId(event.target.value)) {
                  setRole(event.target.value);
                }
              }}
            >
              {ROLE_IDS.map((item) => (
                <option key={item} value={item}>
                  {ROLE_LABELS[item]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mock scenario">
            <select
              className="h-8 rounded-md border border-border bg-card px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={scenario}
              onChange={(event) => {
                const next = MOCK_SCENARIOS.find((item) => item === event.target.value);
                if (next) {
                  setScenario(next);
                }
              }}
            >
              {MOCK_SCENARIOS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </Field>
        </div>
      ) : null}
      <button
        type="button"
        className="rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium shadow-md hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-expanded={open}
        aria-controls="dev-toolbar-panel"
        onClick={() => setOpen((current) => !current)}
      >
        Dev
      </button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="mb-2 flex flex-col gap-1 last:mb-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}
