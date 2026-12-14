import { create } from "zustand";

export type MockMailKind = "verify" | "reset";
export type MockEmailKind = MockMailKind | "form" | "invoice" | "invite";
export type MockMailState = "valid" | "expired" | "used";

export type MockEmail = {
  id: string;
  to: string;
  kind: MockEmailKind;
  state: MockMailState;
  href: string;
  from?: string;
  body?: string;
};

type MockOutboxState = {
  emails: MockEmail[];
  add: (email: Omit<MockEmail, "id">) => void;
};

export const useMockOutboxStore = create<MockOutboxState>((set) => ({
  emails: [],
  add: (email) =>
    set((state) => ({
      emails: [{ ...email, id: `mail_${crypto.randomUUID()}` }, ...state.emails],
    })),
}));
