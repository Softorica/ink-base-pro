import { inquirySchema, type Inquiry, type LeadStage } from "@/schemas/inquiries";

type Row = {
  id: string;
  organizationId: string;
  name: string;
  email: string;
  phone: string;
  source: string;
  stage: LeadStage;
  days: number;
  style: string;
  placement: string;
  budgetMinor: number;
  description: string;
  serviceId?: string;
  artistId?: string;
  clientId?: string;
  lostReason?: string;
  quote?: { amountMinor: number; notes: string };
};

const harbor: Row[] = [
  row("inq_hb_willa", "org_harbor", "Willa Brooks", "willa.brooks@example.com", "+12065550901", "public form", "new", 8, "Fine line", "Forearm", 40000, "Small script on the forearm."),
  row("inq_hb_consult", "org_harbor", "Noah Bennett", "noah.bennett@example.com", "+12065550198", "instagram", "consultation_offered", 5, "Illustrative", "Calf", 120000, "Cover-up consult for a calf piece.", "svc_custom", "usr_casey", "cli_noah"),
  row("inq_hb_june", "org_harbor", "June Hale", "june.hale@example.com", "+12065550914", "website", "contacted", 6, "Traditional", "Shoulder", 80000, "American traditional swallow."),
  row("inq_hb_quoted", "org_harbor", "Chris Dalton", "chris.dalton@example.com", "+12065550922", "instagram", "quoted", 9, "Blackwork", "Back", 250000, "Half-day back piece.", "", "", "", { amountMinor: 180000, notes: "Half-day session, black and grey." }),
  row("inq_hb_booked", "org_harbor", "Parker Ellis", "parker.ellis@example.com", "+12065550930", "public form", "booked", 12, "Lettering", "Rib", 60000, "Short line of text on the ribs."),
  row("inq_hb_lost", "org_harbor", "Remy Cho", "remy.cho@example.com", "+12065550941", "website", "lost", 15, "Color", "Thigh", 30000, "Full color thigh piece.", "", "", "", undefined, "Budget was below the minimum."),
  row("inq_hb_sage", "org_harbor", "Sage Porter", "sage.porter@example.com", "+12065550955", "instagram", "new", 3, "Script", "Wrist", 25000, "A name in script on the wrist."),
  row("inq_hb_lane", "org_harbor", "Lane Foster", "lane.foster@example.com", "+12065550963", "public form", "contacted", 4, "Fine line", "Ankle", 35000, "A small floral band on the ankle."),
];

const northline: Row[] = [
  row("inq_nl_alex", "org_northline", "Alex Rivera", "alex.rivera@example.com", "+15125550114", "instagram", "consultation_offered", 4, "Fine line", "Wrist", 30000, "Small wrist piece.", "svc_flash", "usr_maya", "cli_alex"),
  row("inq_nl_rita", "org_northline", "Rita Solis", "rita.solis@example.com", "+15125550901", "public form", "new", 2, "Blackwork", "Forearm", 90000, "A bold forearm band."),
  row("inq_nl_owen", "org_northline", "Owen Blake", "owen.blake@example.com", "+15125550912", "website", "contacted", 7, "Traditional", "Calf", 70000, "A dagger and rose."),
  row("inq_nl_quoted", "org_northline", "Noor Haddad", "noor.haddad@example.com", "+15125550920", "instagram", "quoted", 10, "Ornamental", "Chest", 200000, "Ornamental chest panel.", "", "", "", { amountMinor: 150000, notes: "Two sessions, linework first." }),
  row("inq_nl_booked", "org_northline", "Pilar Gomez", "pilar.gomez@example.com", "+15125550933", "public form", "booked", 11, "Script", "Collarbone", 28000, "One word on the collarbone."),
  row("inq_nl_lost", "org_northline", "Samir West", "samir.west@example.com", "+15125550944", "website", "lost", 16, "Color", "Sleeve", 400000, "Full color sleeve.", "", "", "", undefined, "Wanted a date the studio cannot offer."),
  row("inq_nl_tess", "org_northline", "Tess Okonkwo", "tess.okonkwo@example.com", "+15125550958", "instagram", "new", 1, "Fine line", "Shoulder", 45000, "A botanical shoulder piece."),
  row("inq_nl_hugh", "org_northline", "Hugh Marlow", "hugh.marlow@example.com", "+15125550967", "public form", "contacted", 6, "Lettering", "Arm", 32000, "A short quote on the upper arm."),
];

function row(
  id: string,
  organizationId: string,
  name: string,
  email: string,
  phone: string,
  source: string,
  stage: LeadStage,
  days: number,
  style: string,
  placement: string,
  budgetMinor: number,
  description: string,
  serviceId = "",
  artistId = "",
  clientId = "",
  quote?: { amountMinor: number; notes: string },
  lostReason = "",
): Row {
  return { id, organizationId, name, email, phone, source, stage, days, style, placement, budgetMinor, description, serviceId, artistId, clientId, lostReason, quote };
}

function ago(days: number) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
}

function ahead(days: number) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function build(item: Row): Inquiry {
  const at = ago(item.days);
  const actorId = item.organizationId === "org_harbor" ? "usr_riley" : "usr_maya";
  return inquirySchema.parse({
    id: item.id,
    organizationId: item.organizationId,
    source: item.source,
    createdAt: at,
    updatedAt: at,
    consent: true,
    stage: item.stage,
    name: item.name,
    email: item.email,
    phone: item.phone,
    style: item.style,
    placement: item.placement,
    budgetMinor: item.budgetMinor,
    description: item.description,
    serviceId: item.serviceId ?? "",
    artistId: item.artistId ?? "",
    assignedArtistId: item.artistId ?? "",
    clientId: item.clientId ?? "",
    lostReason: item.lostReason ?? "",
    quote: item.quote ? { amountMinor: item.quote.amountMinor, currency: "USD", validUntil: ahead(21), notes: item.quote.notes } : null,
    attachments: item.id.endsWith("consult") ? [{ name: "reference.jpg", size: 180000 }] : [],
    messages: [{ id: `${item.id}_m1`, at, authorId: "guest", body: item.description }],
    transitions: item.stage === "new" ? [] : [{ at, actorId, from: "new", to: item.stage, reason: item.lostReason ?? "" }],
  });
}

export const inquiries = [...harbor, ...northline].map(build);
