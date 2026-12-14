export function branchIsBookable(status: string) {
  return status !== "disabled";
}

export function closureCovers(closures: { from: string; to: string }[], date: string) {
  return closures.some((item) => date >= item.from && date <= item.to);
}
