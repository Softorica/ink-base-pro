import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createFormTemplate,
  fetchFormTemplate,
  fetchForms,
  fetchIssuedForm,
  fetchSignForm,
  issueForm,
  publishFormTemplate,
  submitIssuedForm,
  submitSignForm,
  type FormDraft,
} from "@/features/forms/api";
import { useMockScenarioStore } from "@/stores/mock-scenario-store";
import { useSessionStore } from "@/stores/session-store";

function useScope() {
  const branchId = useSessionStore((state) => state.branchId);
  const scenario = useMockScenarioStore((state) => state.scenario);
  return { branchId, scenario };
}

export function useFormList(clientId = "") {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["forms", branchId, scenario, clientId],
    queryFn: () => fetchForms(clientId),
    enabled: Boolean(branchId),
  });
}

export function useFormTemplate(id: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["form-template", id, branchId, scenario],
    queryFn: () => fetchFormTemplate(id),
    enabled: Boolean(branchId && id),
  });
}

export function useIssuedForm(id: string) {
  const { branchId, scenario } = useScope();
  return useQuery({
    queryKey: ["issued-form", id, branchId, scenario],
    queryFn: () => fetchIssuedForm(id),
    enabled: Boolean(branchId && id),
  });
}

export function useSignForm(token: string) {
  const scenario = useMockScenarioStore((state) => state.scenario);
  return useQuery({
    queryKey: ["sign-form", token, scenario],
    queryFn: () => fetchSignForm(token),
    enabled: Boolean(token),
  });
}

export function useCreateForm() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (draft: FormDraft) => createFormTemplate(draft),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["forms"] }),
  });
}

export function usePublishForm(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (draft: FormDraft) => publishFormTemplate(id, draft),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["forms"] });
      void client.invalidateQueries({ queryKey: ["form-template", id] });
    },
  });
}

export function useIssueForm(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: { clientId: string; bookingId: string }) => issueForm(id, input),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["forms"] }),
  });
}

export function useSignIssued(id: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => submitIssuedForm(id, body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ["forms"] });
      void client.invalidateQueries({ queryKey: ["issued-form", id] });
    },
  });
}

export function usePublicSign(token: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (body: unknown) => submitSignForm(token, body),
    onSuccess: () => void client.invalidateQueries({ queryKey: ["sign-form", token] }),
  });
}
