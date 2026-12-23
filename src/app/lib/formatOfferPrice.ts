export function formatOfferPrice(amount: number, priceUnit: string): string {
  const formatted = amount.toLocaleString("de-DE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  });
  const unit = priceUnit.replace(/^EUR\s*\/\s*/i, "").trim();

  if (!unit) return formatted;
  return /^pro /i.test(unit)
    ? `${formatted} pro ${unit.slice(4)}`
    : `${formatted} / ${unit}`;
}
