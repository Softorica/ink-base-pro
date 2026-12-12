import { failure } from "@/mocks/booking-access";
import { db, saveMockRecords } from "@/mocks/db";

import { portalClient } from "./portal-access";

function view(client: (typeof db.clients)[number]) {
  return {
    displayName: client.displayName,
    email: client.contact.email,
    phone: client.contact.phone,
    photos: client.consents.photos && client.consents.photoConsent,
    outreach: client.consents.marketing && client.consents.marketingConsent,
  };
}

export function readProfile() {
  const access = portalClient("client.profile");
  if ("error" in access) {
    return access;
  }
  return { data: view(access.client) };
}

export function saveProfile(body: unknown) {
  const access = portalClient("client.profile");
  if ("error" in access) {
    return access;
  }
  const record = body && typeof body === "object" ? body as { phone?: string; photos?: boolean; outreach?: boolean } : {};
  const phone = String(record.phone ?? "").trim();
  if (phone.replace(/\D/g, "").length < 7) {
    return failure("VALIDATION", "Enter a phone number.", { phone: ["Enter a phone number."] });
  }
  access.client.contact.phone = phone;
  access.client.consents.photos = Boolean(record.photos);
  access.client.consents.photoConsent = Boolean(record.photos);
  access.client.consents.marketing = Boolean(record.outreach);
  access.client.consents.marketingConsent = Boolean(record.outreach);
  saveMockRecords();
  return { data: view(access.client) };
}
