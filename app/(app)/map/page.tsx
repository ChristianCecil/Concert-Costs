import { MapPageClient } from "@/components/MapPageClient";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/concerts";

export default async function MapPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <PageTransition className="section-stack">
      <PageHeader
        title="Concert Map"
        description="Every venue you have logged — hover a pin to see show details."
      />
      {error && (
        <div role="alert" className="alert alert-error shadow-sm">
          <span>{error.message}</span>
        </div>
      )}
      <MapPageClient concerts={concerts} />
    </PageTransition>
  );
}
