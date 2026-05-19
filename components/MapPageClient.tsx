"use client";

import dynamic from "next/dynamic";
import type { Concert } from "@/lib/concerts";

const ConcertMap = dynamic(
  () =>
    import("@/components/ConcertMap").then((mod) => ({
      default: mod.ConcertMap,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="app-card h-[28rem] md:h-[32rem] flex items-center justify-center animate-pulse">
        <span className="text-base-content/60">Loading map…</span>
      </div>
    ),
  }
);

export function MapPageClient({ concerts }: { concerts: Concert[] }) {
  return <ConcertMap concerts={concerts} />;
}
