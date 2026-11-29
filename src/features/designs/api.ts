import { apiRequest } from "@/lib/api/client";
import { projectDetailSchema, type ProjectDetail } from "@/schemas/projects";

function save(id: string, action: string, body: unknown) {
  return apiRequest<ProjectDetail>(`/projects/${id}/${action}`, { method: "POST", body }).then((result) => projectDetailSchema.parse(result.data));
}

export function addDesignVersion(id: string, input: { notes: string; shared: boolean }) {
  return save(id, "versions", input);
}

export function requestDesignApproval(id: string) {
  return save(id, "approval-request", {});
}

export function approveDesign(id: string, versionId: string) {
  return save(id, "approve", { versionId, asClient: true });
}

export function commentOnDesign(id: string, designId: string, body: string) {
  return save(id, "comments", { designId, body });
}
