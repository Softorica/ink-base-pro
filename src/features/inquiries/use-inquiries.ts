import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  assignInquiry,
  convertInquiry,
  fetchInquiries,
  fetchInquiry,
  fetchInquiryContext,
  replyToInquiry,
  saveInquiryQuote,
  saveInquiryStage,
  submitInquiry,
} from "@/features/inquiries/api";
import type { InquiryInput } from "@/schemas/inquiries";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

export function useInquiryContext(slug: string) {
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["inquiry-context", slug, scenario],
    queryFn: () => fetchInquiryContext(slug),
  });
}

export function useSubmitInquiry(slug: string) {
  return useMutation({ mutationFn: (input: InquiryInput) => submitInquiry(slug, input) });
}

export function useInquiryList() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["inquiries", branchId, scenario],
    queryFn: fetchInquiries,
    enabled: Boolean(branchId),
  });
}

export function useInquiry(id: string) {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["inquiry", id, branchId, scenario],
    queryFn: () => fetchInquiry(id),
    enabled: Boolean(branchId && id),
  });
}

function useRefresh(id: string) {
  const client = useQueryClient();
  return () => {
    void client.invalidateQueries({ queryKey: ["inquiry", id] });
    void client.invalidateQueries({ queryKey: ["inquiries"] });
  };
}

export function useInquiryStage(id: string) {
  const refresh = useRefresh(id);
  return useMutation({
    mutationFn: (input: { stage: string; reason: string }) => saveInquiryStage(id, input.stage, input.reason),
    onSuccess: refresh,
  });
}

export function useInquiryReply(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (body: string) => replyToInquiry(id, body), onSuccess: refresh });
}

export function useInquiryAssign(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (artistId: string) => assignInquiry(id, artistId), onSuccess: refresh });
}

export function useInquiryQuote(id: string) {
  const refresh = useRefresh(id);
  return useMutation({ mutationFn: (input: { amount: string; validUntil: string; notes: string }) => saveInquiryQuote(id, input), onSuccess: refresh });
}

export function useInquiryConvert(id: string) {
  const client = useQueryClient();
  const refresh = useRefresh(id);
  return useMutation({
    mutationFn: () => convertInquiry(id),
    onSuccess: () => {
      refresh();
      void client.invalidateQueries({ queryKey: ["clients"] });
    },
  });
}
