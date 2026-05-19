"use client";

import { motion } from "motion/react";
import {
  costPerHour,
  funPointsPer100,
  topCostCategories,
  totalCost,
  type Concert,
} from "@/lib/concerts";
import {
  formatCurrency,
  formatDate,
  formatFunPoints,
} from "@/lib/format";
import { MapPin, Star } from "lucide-react";

export function ConcertCard({ concert }: { concert: Concert }) {
  const total = totalCost(concert);
  const cph = costPerHour(total, Number(concert.hours_at_event));
  const fp100 = funPointsPer100(concert.fun_rating, total);
  const categories = topCostCategories(concert);
  const funPercent = (concert.fun_rating / 10) * 100;

  return (
    <motion.article
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2 }}
      className="app-card overflow-hidden hover:shadow-md transition-shadow"
    >
      <div className="h-1.5 bg-gradient-to-r from-primary via-secondary to-accent" />
      <div className="card-body gap-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="card-title text-xl truncate">{concert.concert_name}</h2>
            <p className="text-base-content/80 truncate">{concert.artist}</p>
          </div>
          <div className="badge badge-primary gap-1 shrink-0">
            <Star className="h-3 w-3 fill-current" aria-hidden />
            {concert.fun_rating}/10
          </div>
        </div>

        <p className="flex items-center gap-2 text-sm text-base-content/70">
          <MapPin className="h-4 w-4 shrink-0" aria-hidden />
          <span className="truncate">
            {concert.venue} · {concert.city}, {concert.state}
          </span>
        </p>
        <p className="text-sm font-medium">{formatDate(concert.concert_date)}</p>

        <div className="space-y-1">
          <div className="flex justify-between text-xs text-base-content/60">
            <span>Fun meter</span>
            <span>{concert.fun_rating}/10</span>
          </div>
          <progress
            className="progress progress-primary w-full h-2"
            value={funPercent}
            max={100}
            aria-label={`Fun rating ${concert.fun_rating} out of 10`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MiniStat label="Total cost" value={formatCurrency(total)} />
          <MiniStat label="Cost per hour" value={formatCurrency(cph)} />
          <MiniStat
            label="Fun Points per $100"
            value={formatFunPoints(fp100)}
            className="col-span-2"
          />
        </div>

        {categories.length > 0 && (
          <div>
            <p className="text-xs font-medium text-base-content/60 mb-2">
              Main cost categories
            </p>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <span key={c.label} className="badge badge-soft badge-primary">
                  {c.label}: {formatCurrency(c.amount)}
                </span>
              ))}
            </div>
          </div>
        )}

        {concert.notes && (
          <p className="text-sm border-t border-base-300/50 pt-3 text-base-content/80">
            <span className="font-medium">Notes: </span>
            {concert.notes}
          </p>
        )}
      </div>
    </motion.article>
  );
}

function MiniStat({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={`bg-base-200/80 rounded-xl p-3 ${className}`}>
      <p className="text-xs text-base-content/60">{label}</p>
      <p className="text-sm sm:text-base font-semibold mt-0.5 tabular-nums">
        {value}
      </p>
    </div>
  );
}
