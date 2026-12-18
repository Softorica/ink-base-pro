import type { ReactNode } from "react";

export const ART_NAMES = ["calendar", "clients", "inquiries", "projects", "forms", "invoices", "inventory", "reports", "search", "success", "offline", "generic"] as const;

export type ArtName = (typeof ART_NAMES)[number];

function Frame({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 80 64" className="h-16 w-20" aria-hidden="true">
      <rect x="6" y="8" width="68" height="48" rx="10" className="fill-teal-50 stroke-teal-600 dark:fill-teal-900 dark:stroke-teal-200" strokeWidth="1.5" />
      {children}
    </svg>
  );
}

const mark = "fill-none stroke-teal-700 dark:stroke-teal-100";

function CalendarArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M22 22h36M22 30h14M40 30h18M22 38h10" /></Frame>;
}
function ClientsArt() {
  return <Frame><circle className={mark} cx="40" cy="28" r="6" strokeWidth="1.5" /><path className={mark} strokeWidth="1.5" d="M26 44c2-6 8-8 14-8s12 2 14 8" /></Frame>;
}
function InquiriesArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M24 24h32v16H34l-8 6v-6h-2z" /></Frame>;
}
function ProjectsArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M24 42V24l16-6 16 6v18l-16 6z" /></Frame>;
}
function FormsArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M28 20h24v26H28zM32 28h16M32 34h12" /></Frame>;
}
function InvoicesArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M30 18h20v28H30zM34 26h12M34 32h8" /></Frame>;
}
function InventoryArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M24 28h32v16H24zM28 28V22h24v6" /></Frame>;
}
function ReportsArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M24 42V30M36 42V24M48 42V34M56 42V28" /></Frame>;
}
function SearchArt() {
  return <Frame><circle className={mark} cx="36" cy="30" r="8" strokeWidth="1.5" /><path className={mark} strokeWidth="1.5" d="M42 36l8 8" /></Frame>;
}
function SuccessArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M28 33l8 8 16-16" /></Frame>;
}
function OfflineArt() {
  return <Frame><path className={mark} strokeWidth="1.5" d="M28 36a12 8 0 0 1 24 0M34 40h12" /></Frame>;
}
function GenericArt() {
  return <Frame><circle className="fill-teal-600 dark:fill-teal-200" cx="40" cy="32" r="4" /></Frame>;
}

const MAP = { calendar: CalendarArt, clients: ClientsArt, inquiries: InquiriesArt, projects: ProjectsArt, forms: FormsArt, invoices: InvoicesArt, inventory: InventoryArt, reports: ReportsArt, search: SearchArt, success: SuccessArt, offline: OfflineArt, generic: GenericArt };

export function StudioArt({ name }: { name: ArtName }) {
  const Art = MAP[name];
  return <Art />;
}
