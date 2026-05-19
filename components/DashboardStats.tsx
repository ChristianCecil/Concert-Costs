import {
  dashboardSummary,
  funPointsPer100,
  totalCost,
  type Concert,
} from "@/lib/concerts";
import { formatCurrency, formatFunPoints, formatNumber } from "@/lib/format";
import {
  Clock,
  DollarSign,
  Music2,
  Smile,
  Ticket,
  Trophy,
} from "lucide-react";

const statIcons = [Music2, DollarSign, Ticket, Smile, Clock] as const;

export function DashboardStats({ concerts }: { concerts: Concert[] }) {
  const summary = dashboardSummary(concerts);

  const statItems = [
    { label: "Total concerts", value: String(summary.totalConcerts) },
    { label: "Total amount spent", value: formatCurrency(summary.totalSpent) },
    {
      label: "Average cost per concert",
      value: formatCurrency(summary.averageCostPerConcert),
    },
    {
      label: "Average fun rating",
      value: formatNumber(summary.averageFunRating, 1),
    },
    {
      label: "Average cost per hour",
      value: formatCurrency(summary.averageCostPerHour),
    },
  ];

  function concertLabel(c: Concert | null) {
    if (!c) return "—";
    return c.concert_name;
  }

  return (
    <div className="space-y-6">
      {summary.totalConcerts === 0 && (
        <div className="alert alert-info shadow-sm">
          <span>
            Add a concert to unlock your stats and charts.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {statItems.map((item, i) => {
          const Icon = statIcons[i];
          return (
            <div
              key={item.label}
              className="stat app-card rounded-2xl p-4 place-items-start"
            >
              <div className="stat-figure text-primary opacity-80">
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <div className="stat-title text-sm">{item.label}</div>
              <div className="stat-value text-2xl tabular-nums">
                {item.value}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <HighlightCard
          title="Best value concert"
          subtitle="Highest Fun Points per $100"
          name={concertLabel(summary.bestValueConcert)}
          detail={
            summary.bestValueConcert
              ? `${formatFunPoints(
                  funPointsPer100(
                    summary.bestValueConcert.fun_rating,
                    totalCost(summary.bestValueConcert)
                  )
                )} pts`
              : "—"
          }
          icon={Trophy}
          featured
        />
        <HighlightCard
          title="Most expensive concert"
          subtitle="Highest total cost"
          name={concertLabel(summary.mostExpensiveConcert)}
          detail={
            summary.mostExpensiveConcert
              ? formatCurrency(totalCost(summary.mostExpensiveConcert))
              : "—"
          }
          icon={DollarSign}
        />
        <HighlightCard
          title="Highest fun rating"
          subtitle="Top fun score"
          name={concertLabel(summary.highestFunConcert)}
          detail={
            summary.highestFunConcert
              ? `${summary.highestFunConcert.fun_rating}/10`
              : "—"
          }
          icon={Smile}
        />
      </div>
    </div>
  );
}

function HighlightCard({
  title,
  subtitle,
  name,
  detail,
  icon: Icon,
  featured = false,
}: {
  title: string;
  subtitle: string;
  name: string;
  detail: string;
  icon: React.ComponentType<{ className?: string }>;
  featured?: boolean;
}) {
  return (
    <div
      className={`app-card overflow-hidden ${
        featured
          ? "bg-gradient-to-br from-primary/20 via-base-100 to-secondary/10 ring-1 ring-primary/20"
          : "bg-gradient-to-br from-base-100 to-base-200/50"
      }`}
    >
      <div className="card-body">
        <div className="flex items-start gap-3">
          <div className="rounded-xl bg-primary/15 p-2.5 text-primary">
            <Icon className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold">{title}</h3>
            <p className="text-xs text-base-content/60">{subtitle}</p>
          </div>
        </div>
        <p className="text-lg font-bold mt-3 truncate">{name}</p>
        <p className="text-primary font-semibold tabular-nums">{detail}</p>
      </div>
    </div>
  );
}
