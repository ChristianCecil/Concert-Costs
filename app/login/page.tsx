export const dynamic = "force-dynamic";

import { Music } from "lucide-react";
import { AuthForm } from "@/components/AuthForm";
import { PageTransition } from "@/components/PageTransition";
import { ThemeSelector } from "@/components/ThemeSelector";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-primary/25 via-base-200 to-secondary/20">
      <div className="container mx-auto px-4 py-8 lg:py-14 max-w-6xl">
        <PageTransition>
          <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-10 lg:mb-14">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-primary text-primary-content shadow-lg shadow-primary/25">
                <Music className="h-8 w-8" aria-hidden />
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
                  Concert Cost Tracker
                </h1>
                <p className="text-base-content/70 mt-1">
                  Remember every show. Know what you spent. See if it was worth it.
                </p>
              </div>
            </div>
            <ThemeSelector />
          </header>

          <section className="grid lg:grid-cols-2 gap-10 lg:gap-14 items-center">
            <div className="space-y-5 order-2 lg:order-1">
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight">
                Your concerts, your story
              </h2>
              <p className="text-base-content/80 leading-relaxed text-lg">
                Log tickets, travel, food, merch, and more. Rate how fun each night
                was. Your personal dashboard shows totals, averages, and charts —
                so you can spot your best-value shows at a glance.
              </p>
              <ul className="space-y-3 text-sm text-base-content/70">
                <li className="flex gap-2">
                  <span className="text-primary font-bold">✓</span>
                  Private — only you see your data
                </li>
                <li className="flex gap-2">
                  <span className="text-primary font-bold">✓</span>
                  Auto-calculated totals and Fun Points per $100
                </li>
                <li className="flex gap-2">
                  <span className="text-primary font-bold">✓</span>
                  Pick a theme that matches your vibe
                </li>
              </ul>
            </div>

            <div className="order-1 lg:order-2 flex justify-center lg:justify-end">
              <AuthForm />
            </div>
          </section>
        </PageTransition>
      </div>
    </main>
  );
}
