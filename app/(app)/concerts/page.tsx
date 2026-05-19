import Link from "next/link";
import { ConcertsListWithSearch } from "@/components/ConcertsListWithSearch";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function MyConcertsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <PageTransition className="section-stack">
      <PageHeader
        title="My Concerts"
        description="Every show you have logged, with costs and fun scores."
        action={
          <Link href="/add" className="btn btn-primary btn-sm min-h-11 focus-ring md:hidden">
            Add
          </Link>
        }
      />
      {error && (
        <div role="alert" className="alert alert-error shadow-sm">
          <span>{error.message}</span>
        </div>
      )}

      <ConcertsListWithSearch concerts={concerts} />
    </PageTransition>
  );
}
