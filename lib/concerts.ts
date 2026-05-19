export type Concert = {
  id: string;
  user_id: string;
  concert_name: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concert_date: string;
  distance_from_home: number;
  hours_at_event: number;
  ticket_cost: number;
  ticket_fees: number;
  parking_cost: number;
  food_drink_cost: number;
  merchandise_cost: number;
  lodging_cost: number;
  travel_cost: number;
  other_cost: number;
  fun_rating: number;
  notes: string | null;
  latitude: number | null;
  longitude: number | null;
  created_at: string;
};

export const COST_FIELDS = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Ticket fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & drink" },
  { key: "merchandise_cost" as const, label: "Merchandise" },
  { key: "lodging_cost" as const, label: "Hotel / lodging" },
  { key: "travel_cost" as const, label: "Travel / gas" },
  { key: "other_cost" as const, label: "Other" },
];

export function toNumber(value: number | string | null | undefined): number {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function totalCost(concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"]>): number {
  return COST_FIELDS.reduce((sum, { key }) => sum + toNumber(concert[key]), 0);
}

export function costPerHour(total: number, hours: number): number {
  if (hours <= 0) return 0;
  return total / hours;
}

export function funPointsPer100(funRating: number, total: number): number {
  if (total <= 0) return 0;
  return (funRating / total) * 100;
}

export function topCostCategories(
  concert: Pick<Concert, (typeof COST_FIELDS)[number]["key"]>,
  limit = 3
): { label: string; amount: number }[] {
  return COST_FIELDS.map(({ key, label }) => ({
    label,
    amount: toNumber(concert[key]),
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export type CategorySpend = { category: string; amount: number };

export function aggregateCategorySpend(concerts: Concert[]): CategorySpend[] {
  const totals = new Map<string, number>();
  for (const concert of concerts) {
    for (const { key, label } of COST_FIELDS) {
      const amount = toNumber(concert[key]);
      if (amount > 0) {
        totals.set(label, (totals.get(label) ?? 0) + amount);
      }
    }
  }
  return Array.from(totals.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}

export type DashboardSummary = {
  totalConcerts: number;
  totalSpent: number;
  averageCostPerConcert: number;
  averageFunRating: number;
  averageCostPerHour: number;
  bestValueConcert: Concert | null;
  mostExpensiveConcert: Concert | null;
  highestFunConcert: Concert | null;
};

export function dashboardSummary(concerts: Concert[]): DashboardSummary {
  if (concerts.length === 0) {
    return {
      totalConcerts: 0,
      totalSpent: 0,
      averageCostPerConcert: 0,
      averageFunRating: 0,
      averageCostPerHour: 0,
      bestValueConcert: null,
      mostExpensiveConcert: null,
      highestFunConcert: null,
    };
  }

  const totals = concerts.map((c) => totalCost(c));
  const totalSpent = totals.reduce((a, b) => a + b, 0);
  const costPerHours = concerts.map((c) =>
    costPerHour(totalCost(c), toNumber(c.hours_at_event))
  );

  let bestValueConcert = concerts[0];
  let bestValue = funPointsPer100(concerts[0].fun_rating, totals[0]);
  let mostExpensiveConcert = concerts[0];
  let maxCost = totals[0];
  let highestFunConcert = concerts[0];
  let maxFun = concerts[0].fun_rating;

  concerts.forEach((concert, i) => {
    const total = totals[i];
    const fp100 = funPointsPer100(concert.fun_rating, total);
    if (fp100 > bestValue) {
      bestValue = fp100;
      bestValueConcert = concert;
    }
    if (total > maxCost) {
      maxCost = total;
      mostExpensiveConcert = concert;
    }
    if (concert.fun_rating > maxFun) {
      maxFun = concert.fun_rating;
      highestFunConcert = concert;
    }
  });

  return {
    totalConcerts: concerts.length,
    totalSpent,
    averageCostPerConcert: totalSpent / concerts.length,
    averageFunRating:
      concerts.reduce((s, c) => s + c.fun_rating, 0) / concerts.length,
    averageCostPerHour:
      costPerHours.reduce((s, v) => s + v, 0) / concerts.length,
    bestValueConcert,
    mostExpensiveConcert,
    highestFunConcert,
  };
}

export type ConcertFormInput = Omit<
  Concert,
  "id" | "user_id" | "created_at" | "latitude" | "longitude"
>;

export const emptyConcertForm = (): ConcertFormInput => ({
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: 0,
  hours_at_event: 3,
  ticket_cost: 0,
  ticket_fees: 0,
  parking_cost: 0,
  food_drink_cost: 0,
  merchandise_cost: 0,
  lodging_cost: 0,
  travel_cost: 0,
  other_cost: 0,
  fun_rating: 7,
  notes: "",
});
