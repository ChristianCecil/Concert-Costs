"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  aggregateCategorySpend,
  funPointsPer100,
  totalCost,
  type Concert,
} from "@/lib/concerts";
import { formatCurrency, formatFunPoints } from "@/lib/format";
import { EmptyState } from "@/components/EmptyState";

const CHART_COLORS = [
  "oklch(var(--p))",
  "oklch(var(--s))",
  "oklch(var(--a))",
  "oklch(var(--in))",
  "oklch(var(--su))",
  "oklch(var(--wa))",
  "oklch(var(--er))",
  "oklch(var(--n))",
];

function truncateLabel(name: string, max = 14) {
  return name.length > max ? `${name.slice(0, max)}…` : name;
}

export function DashboardCharts({ concerts }: { concerts: Concert[] }) {
  if (concerts.length === 0) {
    return (
      <EmptyState message="No concerts logged yet. Add your first concert to start seeing your dashboard." />
    );
  }

  const categoryData = aggregateCategorySpend(concerts);
  const byConcert = concerts.map((c) => {
    const total = totalCost(c);
    return {
      name: truncateLabel(c.concert_name),
      fullName: c.concert_name,
      totalCost: total,
      funRating: c.fun_rating,
      funPer100: funPointsPer100(c.fun_rating, total),
    };
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
      <ChartCard title="Spending by cost category">
        {categoryData.length === 0 ? (
          <p className="text-sm text-base-content/60 text-center py-16">
            No spending recorded yet in your cost fields.
          </p>
        ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="amount"
              nameKey="category"
              cx="50%"
              cy="50%"
              outerRadius={90}
              label={({ category, percent }) =>
                `${category} (${(percent * 100).toFixed(0)}%)`
              }
            >
              {categoryData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Total cost by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} />
            <YAxis tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v: number) => formatCurrency(v)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="totalCost" fill="oklch(var(--p))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun rating by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} />
            <YAxis domain={[0, 10]} />
            <Tooltip labelFormatter={(_, payload) =>
              payload?.[0]?.payload?.fullName ?? ""
            } />
            <Bar dataKey="funRating" fill="oklch(var(--s))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun Points per $100 by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="name" angle={-25} textAnchor="end" height={60} />
            <YAxis />
            <Tooltip
              formatter={(v: number) => formatFunPoints(v)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="funPer100" fill="oklch(var(--a))" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="app-card min-h-[22rem]">
      <div className="card-body">
        <h3 className="card-title text-base mb-2">{title}</h3>
        <div className="min-h-[280px]">{children}</div>
      </div>
    </div>
  );
}
