import type { Closure } from "@/schemas/branch";

export function branchIsBookable(status: string) {
  return status !== "disabled";
}

export function closureCovers(closures: Closure[], date: string) {
  return closures.some((item) => date >= item.from && date <= item.to);
}
