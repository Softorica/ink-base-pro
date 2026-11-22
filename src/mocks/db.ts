import { z } from "zod";

import { bookings } from "@/mocks/bookings";
import { branches } from "@/mocks/branches";
import { clients } from "@/mocks/clients";
import { memberships } from "@/mocks/memberships";
import { organizations } from "@/mocks/organizations";
import { plans } from "@/mocks/plans";
import { roles } from "@/mocks/roles";
import { services } from "@/mocks/services";
import { users } from "@/mocks/users";
import {
  applyRecords,
  changedById,
  readMockEnvelope,
  writeMockEnvelope,
  type MockAccount,
  type MockToken,
} from "@/mocks/persist";
import {
  bookingSchema,
  branchSchema,
  clientSchema,
  membershipSchema,
  organizationSchema,
  roleSchema,
  serviceSchema,
  userSchema,
} from "@/schemas/entities";
import { planSchema } from "@/schemas/plan";

export const db = {
  users: z.array(userSchema).parse(users),
  organizations: z.array(organizationSchema).parse(organizations),
  branches: z.array(branchSchema).parse(branches),
  memberships: z.array(membershipSchema).parse(memberships),
  roles: z.array(roleSchema).parse(roles),
  services: z.array(serviceSchema).parse(services),
  clients: z.array(clientSchema).parse(clients),
  bookings: z.array(bookingSchema).parse(bookings),
  plans: z.array(planSchema).parse(plans),
};

const seedRecords = {
  users: structuredClone(db.users),
  organizations: structuredClone(db.organizations),
  branches: structuredClone(db.branches),
  memberships: structuredClone(db.memberships),
  services: structuredClone(db.services),
};

const stored = readMockEnvelope();
if (stored) {
  applyRecords(userSchema, db.users, stored.users);
  applyRecords(organizationSchema, db.organizations, stored.organizations);
  applyRecords(branchSchema, db.branches, stored.branches);
  applyRecords(membershipSchema, db.memberships, stored.memberships);
  applyRecords(serviceSchema, db.services, stored.services);
}

export function saveMockRecords(auth?: { accounts: MockAccount[]; tokens: MockToken[] }) {
  const previous = readMockEnvelope();
  writeMockEnvelope({
    users: changedById(db.users, seedRecords.users),
    organizations: changedById(db.organizations, seedRecords.organizations),
    branches: changedById(db.branches, seedRecords.branches),
    memberships: changedById(db.memberships, seedRecords.memberships),
    services: changedById(db.services, seedRecords.services),
    accounts: auth?.accounts ?? previous?.accounts ?? [],
    tokens: auth?.tokens ?? previous?.tokens ?? [],
  });
}

const collections = {
  users: db.users,
  organizations: db.organizations,
  branches: db.branches,
  memberships: db.memberships,
  roles: db.roles,
  services: db.services,
  clients: db.clients,
  bookings: db.bookings,
  plans: db.plans,
} as const;

export type MockCollection = keyof typeof collections;

export function readCollection(name: MockCollection) {
  return collections[name];
}

export function readRecord(name: MockCollection, id: string) {
  return collections[name].find((record) => record.id === id) ?? null;
}
