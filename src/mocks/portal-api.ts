import { failure } from "@/mocks/booking-access";

import { checkout, listMoney, receipt, verifyPayment } from "./portal-pay";
import { readProfile, saveProfile } from "./portal-profile";
import { approveDesign, listProjects, projectDetail, requestChanges } from "./portal-projects";
import { cancelVisit, listVisits, postMessage, rescheduleVisit, visitDetail } from "./portal-visits";

export function handlePortal(path: string, method: string, body: unknown) {
  const url = new URL(path, "http://mock.local");
  const parts = url.pathname.split("/").filter(Boolean);
  const area = parts[1] ?? "";
  const id = parts[2] ?? "";
  const action = parts[3] ?? "";
  if (area === "appointments" && method === "GET") {
    return listVisits();
  }
  if (area === "bookings" && method === "GET" && id) {
    return visitDetail(id, url.searchParams.get("date") ?? "");
  }
  if (area === "bookings" && method === "POST" && action === "cancel") {
    return cancelVisit(id);
  }
  if (area === "bookings" && method === "POST" && action === "reschedule") {
    return rescheduleVisit(id, body);
  }
  if (area === "bookings" && method === "POST" && action === "messages") {
    return postMessage(id, body);
  }
  if (area === "projects" && method === "GET" && !id) {
    return listProjects();
  }
  if (area === "projects" && method === "GET") {
    return projectDetail(id);
  }
  if (area === "projects" && method === "POST" && action === "approve") {
    return approveDesign(id, body);
  }
  if (area === "projects" && method === "POST" && action === "changes") {
    return requestChanges(id, body);
  }
  if (area === "payments" && method === "GET" && !id) {
    return listMoney();
  }
  if (area === "payments" && method === "GET") {
    return receipt(id);
  }
  if (area === "payments" && method === "POST" && id === "checkout") {
    return checkout(body);
  }
  if (area === "payments" && method === "POST" && action === "verify") {
    return verifyPayment(id);
  }
  if (area === "profile" && method === "GET") {
    return readProfile();
  }
  if (area === "profile" && method === "POST") {
    return saveProfile(body);
  }
  return failure("NOT_FOUND", "That portal action was not found.", { id: ["Unknown id"] });
}
