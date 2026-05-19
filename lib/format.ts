export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr + "T12:00:00");
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function formatRating(rating: number): string {
  return rating.toFixed(1);
}

export function formatFunPoints(points: number): string {
  return points.toFixed(2);
}

export function formatNumber(value: number, decimals = 1): string {
  return value.toFixed(decimals);
}
