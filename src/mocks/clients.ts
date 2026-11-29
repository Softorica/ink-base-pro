import type { Client } from "@/schemas/entities";

type SeedClient = Omit<Client, "preferences" | "notes" | "archived"> &
  Partial<Pick<Client, "preferences" | "notes" | "archived">>;

const people: SeedClient[] = [
  person("cli_alex", "org_northline", "Alex Rivera", "alex.rivera@example.com", "+15125550114", true, true, ["Returning"], "Fine line, mornings.", "Asked about a small wrist piece."),
  person("cli_juniper", "org_northline", "Juniper Cole", "juniper.cole@example.com", "+15125550122", false, false, [], "Blackwork, afternoons.", ""),
  person("cli_miles", "org_northline", "Miles Ortiz", "miles.ortiz@example.com", "+15125550136", true, false, ["Returning"], "Traditional, weekends.", ""),
  person("cli_sloane", "org_northline", "Sloane Park", "sloane.park@example.com", "+15125550148", false, false, ["New"], "Script, no preference.", ""),
  person("cli_noah", "org_harbor", "Noah Bennett", "noah.bennett@example.com", "+12065550198", false, false, ["Regular"], "Illustrative, Capitol Hill.", ""),
  person("cli_harper", "org_harbor", "Harper Quinn", "harper.quinn@example.com", "+12065550204", true, true, ["Regular"], "Color, Ballard.", "Wants a cover-up consult."),
  person("cli_eden", "org_harbor", "Eden Brooks", "eden.brooks@example.com", "+12065550215", false, false, [], "Fine line, evenings.", ""),
  person("cli_kai", "org_harbor", "Kai Nguyen", "kai.nguyen@example.com", "+12065550227", true, false, ["New"], "Lettering, mornings.", ""),
];

function person(
  id: string,
  organizationId: string,
  displayName: string,
  email: string,
  phone: string,
  marketing: boolean,
  photos: boolean,
  tags: string[],
  preferences: string,
  notes: string,
): SeedClient {
  return {
    id,
    organizationId,
    displayName,
    contact: { email, phone },
    consents: {
      marketing,
      marketingConsent: marketing,
      photos,
      photoConsent: photos,
    },
    preferences,
    notes,
    tags,
    archived: false,
  };
}

export const clients = people;

export const clientSegments = [
  { id: "seg_returning", organizationId: "org_northline", name: "Returning clients", tag: "Returning", search: "" },
  { id: "seg_regulars", organizationId: "org_harbor", name: "Regulars", tag: "Regular", search: "" },
];
