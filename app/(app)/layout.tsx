export const dynamic = "force-dynamic";

import Link from "next/link";
import { redirect } from "next/navigation";
import { AppNav } from "@/components/AppNav";
import { AccountMenu } from "@/components/AccountMenu";
import { ThemeSelector } from "@/components/ThemeSelector";
import { createClient } from "@/lib/supabase/server";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("display_name, favorite_artist, avatar_url")
    .maybeSingle();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-base-100/90 backdrop-blur border-b border-base-300/50 shadow-sm sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4 max-w-6xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <Link href="/dashboard" className="hover:opacity-90 focus-ring rounded-lg">
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight truncate">
                  Concert Cost Tracker
                </h1>
              </Link>
              <p className="text-sm text-base-content/70 mt-1 max-w-xl hidden sm:block">
                Track what you spend on live music and how much fun you had.
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <ThemeSelector className="max-w-[9rem]" />
              <AccountMenu
                email={user.email ?? "User"}
                profile={profileRow}
              />
            </div>
          </div>
          <div className="mt-4 hidden md:block">
            <AppNav />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 md:py-8 max-w-6xl flex-1 pb-24 md:pb-8 page-shell">
        {children}
      </main>

      <div className="md:hidden">
        <AppNav />
      </div>
    </div>
  );
}
