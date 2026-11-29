import { apiRequest } from "@/lib/api/client";
import {
  inquiryContextSchema,
  inquiryDetailSchema,
  inquiryListSchema,
  type InquiryContext,
  type InquiryDetail,
  type InquiryInput,
  type InquiryList,
} from "@/schemas/inquiries";

export function fetchInquiryContext(slug: string) {
  return apiRequest<InquiryContext>(`/public/studios/${encodeURIComponent(slug)}/inquiries`).then((result) => inquiryContextSchema.parse(result.data));
}

export function submitInquiry(slug: string, input: InquiryInput) {
  return apiRequest<{ id: string }>(`/public/studios/${encodeURIComponent(slug)}/inquiries`, { method: "POST", body: input }).then((result) => result.data.id);
}

export function fetchInquiries() {
  return apiRequest<InquiryList>("/inquiries").then((result) => inquiryListSchema.parse(result.data));
}

export function fetchInquiry(id: string) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}`).then((result) => inquiryDetailSchema.parse(result.data));
}

export function saveInquiryStage(id: string, stage: string, reason: string) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}/stage`, { method: "POST", body: { stage, reason } }).then((result) => inquiryDetailSchema.parse(result.data));
}

export function replyToInquiry(id: string, body: string) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}/reply`, { method: "POST", body: { body } }).then((result) => inquiryDetailSchema.parse(result.data));
}

export function assignInquiry(id: string, artistId: string) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}/assign`, { method: "POST", body: { artistId } }).then((result) => inquiryDetailSchema.parse(result.data));
}

export function saveInquiryQuote(id: string, input: { amount: string; validUntil: string; notes: string }) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}/quote`, { method: "POST", body: input }).then((result) => inquiryDetailSchema.parse(result.data));
}

export function convertInquiry(id: string) {
  return apiRequest<InquiryDetail>(`/inquiries/${id}/convert`, { method: "POST", body: {} }).then((result) => inquiryDetailSchema.parse(result.data));
}
