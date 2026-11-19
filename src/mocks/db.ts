import { z } from "zod";

import { bookings } from "@/mocks/bookings";
import { branches } from "@/mocks/branches";
import { clients } from "@/mocks/clients";
import { memberships } from "@/mocks/memberships";
import { organizations } from "@/mocks/organizations";
import { roles } from "@/mocks/roles";
import { services } from "@/mocks/services";
import { users } from "@/mocks/users";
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

export const db = {
  users: z.array(userSchema).parse(users),
  organizations: z.array(organizationSchema).parse(organizations),
  branches: z.array(branchSchema).parse(branches),
  memberships: z.array(membershipSchema).parse(memberships),
  roles: z.array(roleSchema).parse(roles),
  services: z.array(serviceSchema).parse(services),
  clients: z.array(clientSchema).parse(clients),
  bookings: z.array(bookingSchema).parse(bookings),
};

const collections = {
  users: db.users,
  organizations: db.organizations,
  branches: db.branches,
  memberships: db.memberships,
  roles: db.roles,
  services: db.services,
  clients: db.clients,
  bookings: db.bookings,
} as const;

export type MockCollection = keyof typeof collections;

export function readCollection(name: MockCollection) {
  return collections[name];
}

export function readRecord(name: MockCollection, id: string) {
  return collections[name].find((record) => record.id === id) ?? null;
}
