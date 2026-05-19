import Link from "next/link";
import { DashboardCharts } from "@/components/DashboardCharts";
import { DashboardStats } from "@/components/DashboardStats";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <PageTransition className="section-stack">
      <PageHeader
        title="Dashboard"
        description="Overview of your concert spending and fun scores."
        action={
          <Link href="/add" className="btn btn-primary btn-sm min-h-11 focus-ring">
            Add concert
          </Link>
        }
      />
      {error && (
        <div role="alert" className="alert alert-error shadow-sm">
          <span>{error.message}</span>
        </div>
      )}
      <DashboardStats concerts={concerts} />
      <DashboardCharts concerts={concerts} />
    </PageTransition>
  );
}
