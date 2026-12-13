import { addSupportFlag, adjustEntitlement, editPlan, requestSupportAccess, reviewConnect, suspendTenant } from "@/mocks/admin-actions";
import { connectQueue, overview, planCatalog, subscriptionList, tenantDetail, tenantList } from "@/mocks/admin-read";
import { denied, failure } from "@/mocks/booking-access";
import { can, type Permission } from "@/lib/permissions";
import { useSessionStore } from "@/stores/session-store";

function gate(permission: Permission) {
  const session = useSessionStore.getState();
  if (!session.authenticated || !can(session.role, permission)) {
    return denied();
  }
  return session;
}

export function handleAdmin(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const area = parts[1] ?? "";
  const id = parts[2] ?? "";
  const action = parts[3] ?? "";
  if (area === "overview") {
    const session = gate("admin.overview");
    return "error" in session ? session : { data: overview() };
  }
  if (area === "tenants") {
    return tenants(method, id, action, url, body);
  }
  if (area === "plans") {
    const session = gate("admin.plans");
    if ("error" in session) {
      return session;
    }
    return method === "POST" ? editPlan(body) : { data: planCatalog() };
  }
  if (area === "subscriptions") {
    const session = gate("admin.subscriptions");
    return "error" in session ? session : { data: subscriptionList() };
  }
  if (area === "connect") {
    return connect(method, id, action, body);
  }
  return failure("NOT_FOUND", "That admin action was not found.", { path: ["Unknown resource"] });
}

function tenants(method: string, id: string, action: string, url: URL, body: unknown) {
  const session = gate("admin.tenants");
  if ("error" in session) {
    return session;
  }
  if (!id) {
    return { data: tenantList(url.searchParams.get("q") ?? "", url.searchParams.get("state") ?? "") };
  }
  if (method === "GET") {
    const detail = tenantDetail(id);
    return detail ? { data: detail } : failure("NOT_FOUND", "That tenant was not found.", { id: ["Unknown id"] });
  }
  if (action === "suspend") {
    return suspendTenant(id, body, "suspended");
  }
  if (action === "reactivate") {
    return suspendTenant(id, body, "active");
  }
  if (action === "entitlement") {
    return adjustEntitlement(id, body);
  }
  if (action === "flag") {
    return addSupportFlag(id, body);
  }
  if (action === "access") {
    return requestSupportAccess(id, body);
  }
  return failure("NOT_FOUND", "That admin action was not found.", { path: ["Unknown resource"] });
}

function connect(method: string, id: string, action: string, body: unknown) {
  const session = gate("admin.connect");
  if ("error" in session) {
    return session;
  }
  if (method === "GET") {
    return { data: connectQueue() };
  }
  if (action === "approve") {
    return reviewConnect(id, body, "approve");
  }
  if (action === "remediation") {
    return reviewConnect(id, body, "remediation");
  }
  return failure("NOT_FOUND", "That admin action was not found.", { path: ["Unknown resource"] });
}
