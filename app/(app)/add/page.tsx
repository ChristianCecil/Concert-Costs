import { ConcertForm } from "@/components/ConcertForm";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition } from "@/components/PageTransition";

export default function AddConcertPage() {
  return (
    <PageTransition className="section-stack">
      <PageHeader
        title="Add Concert"
        description="Log a show you attended. Totals and fun scores are calculated for you."
      />
      <ConcertForm />
    </PageTransition>
  );
}
