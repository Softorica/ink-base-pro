import type { Client } from "@/schemas/entities";

type SeedClient = Omit<Client, "preferences" | "notes" | "archived"> &
  Partial<Pick<Client, "preferences" | "notes" | "archived">>;

const ORIGINAL = new Set([
  "cli_alex",
  "cli_juniper",
  "cli_miles",
  "cli_sloane",
  "cli_noah",
  "cli_harper",
  "cli_eden",
  "cli_kai",
]);

const TAGS = [["New"], ["Returning"], ["Flash"], ["Cover-up"], ["Fine line"], ["Regular"], []] as const;
const PREFS = [
  "Fine line, mornings.",
  "Blackwork, afternoons.",
  "Traditional, weekends.",
  "Color, evenings.",
  "Script, no preference.",
  "Cover-up consult.",
];

const NORTHLINE = [
  "Blake Chen",
  "Camille Ortiz",
  "Devon Brooks",
  "Elena Vasquez",
  "Felix Nguyen",
  "Greta Holm",
  "Hugo Patel",
  "Iris Delgado",
  "Jonah Kim",
  "Keisha Adams",
  "Lena Hoffman",
  "Marco Diaz",
  "Nina Shah",
  "Omar Wright",
  "Priya Nair",
  "Rosa Bennett",
  "Theo Clark",
  "Uma Singh",
  "Vera Lopez",
  "Wes Carter",
  "Yara Mensah",
];

const HARBOR = [
  "Ada Flores",
  "Beau Grant",
  "Cora Hale",
  "Drew Ivers",
  "Elise Jung",
  "Finn Keller",
  "Gia Lopez",
  "Hank Moore",
  "Imani Nash",
  "Jules Ortega",
  "Kara Peck",
  "Leo Quinn",
  "Mina Reed",
  "Nate Silva",
  "Olive Tran",
  "Paul Underwood",
  "Rhea Vale",
  "Seth Walsh",
  "Talia Young",
  "Uri Zimmerman",
  "Veda Alvarez",
];

const people: SeedClient[] = [
  person("cli_alex", "org_northline", "Alex Rivera", "alex.rivera@example.com", "+15125550114", true, true, ["Returning"], "Fine line, mornings.", "Asked about a small wrist piece."),
  person("cli_juniper", "org_northline", "Juniper Cole", "juniper.cole@example.com", "+15125550122", false, false, [], "Blackwork, afternoons.", ""),
  person("cli_miles", "org_northline", "Miles Ortiz", "miles.ortiz@example.com", "+15125550136", true, false, ["Returning"], "Traditional, weekends.", ""),
  person("cli_sloane", "org_northline", "Sloane Park", "sloane.park@example.com", "+15125550148", false, false, ["New"], "Script, no preference.", ""),
  person("cli_noah", "org_harbor", "Noah Bennett", "noah.bennett@example.com", "+12065550198", false, false, ["Regular"], "Illustrative, Capitol Hill.", ""),
  person("cli_harper", "org_harbor", "Harper Quinn", "harper.quinn@example.com", "+12065550204", true, true, ["Regular"], "Color, Ballard.", "Wants a cover-up consult."),
  person("cli_eden", "org_harbor", "Eden Brooks", "eden.brooks@example.com", "+12065550215", false, false, [], "Fine line, evenings.", ""),
  person("cli_kai", "org_harbor", "Kai Nguyen", "kai.nguyen@example.com", "+12065550227", true, false, ["New"], "Lettering, mornings.", ""),
  ...extra("org_northline", "nl", "51255503", NORTHLINE),
  ...extra("org_harbor", "hb", "20655503", HARBOR),
];

function extra(organizationId: string, prefix: string, phonePrefix: string, names: string[]) {
  return names.map((displayName, index) => {
    const tags = [...(TAGS[index % TAGS.length] ?? [])];
    const safeTags = organizationId === "org_northline" && tags.includes("Returning") && displayName < "Alex Rivera" ? ["New"] : tags;
    const slug = displayName.toLowerCase().replace(/[^a-z]+/g, ".").replace(/^\.|\.$/g, "");
    return person(
      `cli_${prefix}_${String(index + 5).padStart(2, "0")}`,
      organizationId,
      displayName,
      `${slug}@example.com`,
      `+1${phonePrefix}${String(index + 1).padStart(2, "0")}`,
      index % 2 === 0,
      index % 3 === 0,
      safeTags,
      PREFS[index % PREFS.length] ?? "",
      index % 4 === 0 ? "Booked a follow-up after the consult." : "",
    );
  });
}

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
    userId: "",
  };
}

const portalUsers: Record<string, string> = {
  cli_alex: "usr_alex",
  cli_juniper: "usr_juniper",
  cli_noah: "usr_noah",
  cli_kai: "usr_kai",
};

export const clients = people.map((item) => ({ ...item, userId: portalUsers[item.id] ?? "" }));

export function extraHistoryIds(organizationId: string) {
  return clients.filter((item) => item.organizationId === organizationId && !ORIGINAL.has(item.id)).map((item) => item.id);
}

export const clientSegments = [
  { id: "seg_returning", organizationId: "org_northline", name: "Returning clients", tag: "Returning", search: "" },
  { id: "seg_regulars", organizationId: "org_harbor", name: "Regulars", tag: "Regular", search: "" },
];
