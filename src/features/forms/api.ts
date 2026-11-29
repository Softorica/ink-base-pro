import { apiRequest } from "@/lib/api/client";
import {
  formListSchema,
  formTemplateViewSchema,
  issuedViewSchema,
  type FormField,
  type FormList,
  type FormTemplateView,
  type IssuedView,
} from "@/schemas/forms";

export type FormDraft = {
  name: string;
  consentText: string;
  fields: FormField[];
};

export function fetchForms(clientId = "") {
  const query = clientId ? `?clientId=${encodeURIComponent(clientId)}` : "";
  return apiRequest<FormList>(`/forms${query}`).then((result) => formListSchema.parse(result.data));
}

export function fetchFormTemplate(id: string) {
  return apiRequest<FormTemplateView>(`/forms/${id}`).then((result) => formTemplateViewSchema.parse(result.data));
}

export function createFormTemplate(draft: FormDraft) {
  return apiRequest<{ id: string }>("/forms", { method: "POST", body: draft }).then((result) => result.data.id);
}

export function publishFormTemplate(id: string, draft: FormDraft) {
  return apiRequest<FormTemplateView>(`/forms/${id}/publish`, { method: "POST", body: draft }).then((result) => formTemplateViewSchema.parse(result.data));
}

export function issueForm(id: string, input: { clientId: string; bookingId: string }) {
  return apiRequest<{ id: string; href: string }>(`/forms/${id}/issue`, { method: "POST", body: input }).then((result) => result.data);
}

export function fetchIssuedForm(id: string) {
  return apiRequest<IssuedView>(`/forms/issued/${id}`).then((result) => issuedViewSchema.parse(result.data));
}

export function fetchSignForm(token: string) {
  return apiRequest<IssuedView>(`/forms/sign/${token}`).then((result) => issuedViewSchema.parse(result.data));
}

export function submitIssuedForm(id: string, body: unknown) {
  return apiRequest<IssuedView>(`/forms/issued/${id}/sign`, { method: "POST", body }).then((result) => issuedViewSchema.parse(result.data));
}

export function submitSignForm(token: string, body: unknown) {
  return apiRequest<IssuedView>(`/forms/sign/${token}`, { method: "POST", body }).then((result) => issuedViewSchema.parse(result.data));
}
