type DepositService = {
  price: { amountMinor: number };
  deposit?: { amountMinor: number };
  depositPolicy?: "none" | "fixed" | "percentage";
  depositPercent?: number;
};

export function depositAmountCents(service: DepositService) {
  if (service.depositPolicy === "percentage") {
    return Math.round((service.price.amountMinor * (service.depositPercent ?? 0)) / 100);
  }
  if (service.depositPolicy === "fixed") {
    return service.deposit?.amountMinor ?? 0;
  }
  return 0;
}
