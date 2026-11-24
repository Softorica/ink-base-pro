"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";

import { DevMailPanel } from "@/components/dev/dev-mail-panel";
import { DevSignIn } from "@/components/dev/dev-sign-in";

import { ROLE_IDS, ROLE_LABELS } from "@/lib/constants/roles";
import { MOCK_SCENARIOS } from "@/lib/api/scenario";
import { isRoleId } from "@/lib/permissions";
import { organizations } from "@/lib/session";
import { resetMockData } from "@/mocks/persist";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";
import { useUiStore } from "@/stores/ui-store";

export function DevToolbar() {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"context" | "mail">("context");
  const t = useTranslations("dev");
  const router = useRouter();
  const pathname = usePathname();
  const authenticated = useSessionStore((state) => state.authenticated);
  const organizationId = useSessionStore((state) => state.organizationId);
  const role = useSessionStore((state) => state.role);
  const setOrganization = useSessionStore((state) => state.setOrganization);
  const setRole = useSessionStore((state) => state.setRole);
  const expire = useSessionStore((state) => state.expire);
  const scenario = useMockScenarioStore((state) => state.scenario);
  const setScenario = useMockScenarioStore((state) => state.setScenario);
  const sidebarCollapsed = useUiStore((state) => state.sidebarCollapsed);
  const offset = sidebarCollapsed
    ? "md:left-[calc(4rem+0.75rem)]"
    : "md:left-[calc(var(--spacing-sidebar)+0.75rem)]";

  return (
    <div
      className={`fixed bottom-3 left-3 z-40 flex flex-col items-start gap-2 ${offset}`}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setOpen(false);
        }
      }}
    >
      {open ? (
        <div
          id="dev-toolbar-panel"
          className="w-80 max-w-[calc(100vw-1.5rem)] rounded-lg border border-border bg-card p-3 text-sm shadow-md"
        >
          <div className="mb-3 flex gap-2" role="tablist">
            <TabButton selected={tab === "context"} onSelect={() => setTab("context")}>
              {t("context")}
            </TabButton>
            <TabButton selected={tab === "mail"} onSelect={() => setTab("mail")}>
              {t("mail")}
            </TabButton>
          </div>
          {tab === "mail" ? <DevMailPanel /> : null}
          {tab === "context" ? (
            <>
          <DevSignIn />
          <Field label={t("organization")}>
            <select
              className="h-8 rounded-md border border-border bg-card px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={organizationId}
              disabled={!authenticated || !organizationId}
              onChange={(event) => setOrganization(event.target.value)}
            >
              {organizationId ? null : <option value="">{t("signedOut")}</option>}
              {organizations().map((item) => (
                <option key={item.id} value={item.id}>
                  {item.displayName}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("role")}>
            <select
              className="h-8 rounded-md border border-border bg-card px-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              value={role}
              disabled={!authenticated || !organizationId}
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
          <Field label={t("scenario")}>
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
          <button
            type="button"
            className="mt-1 w-full rounded-md border border-border px-2 py-1 text-xs hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50"
            disabled={!authenticated}
            onClick={() => {
              expire();
              const next = `${pathname}${window.location.search}`;
              router.push(`/login?next=${encodeURIComponent(next)}&reason=expired`);
            }}
          >
            {t("expireSession")}
          </button>
          <button
            type="button"
            className="mt-1 w-full rounded-md border border-border px-2 py-1 text-xs hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            onClick={() => resetMockData()}
          >
            {t("resetData")}
          </button>
            </>
          ) : null}
        </div>
      ) : null}
      <button
        type="button"
        className="h-8 rounded-full border border-border bg-card px-3 text-xs font-medium shadow-md hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-expanded={open}
        aria-controls="dev-toolbar-panel"
        onClick={() => setOpen((current) => !current)}
      >
        Dev
      </button>
    </div>
  );
}

function TabButton({
  selected,
  onSelect,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      className={selected ? "rounded-md bg-accent px-2 py-1 text-xs font-medium" : "rounded-md px-2 py-1 text-xs"}
      onClick={onSelect}
    >
      {children}
    </button>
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
