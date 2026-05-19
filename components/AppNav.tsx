"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ListMusic, MapPin, PlusCircle, UserRound } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", shortLabel: "Home", icon: BarChart3 },
  { href: "/map", label: "Map", shortLabel: "Map", icon: MapPin },
  { href: "/add", label: "Add Concert", shortLabel: "Add", icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", shortLabel: "Shows", icon: ListMusic },
  { href: "/profile", label: "Profile", shortLabel: "You", icon: UserRound },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop / tablet: lifted tabs */}
      <nav className="hidden md:block w-full" aria-label="Main navigation">
        <div role="tablist" className="tabs tabs-lifted tabs-lg w-full">
          {links.map(({ href, label, icon: Icon }) => {
            const active =
              pathname === href ||
              (href === "/profile" && pathname.startsWith("/profile"));
            return (
              <Link
                key={href}
                href={href}
                role="tab"
                aria-current={active ? "page" : undefined}
                className={`tab flex-1 gap-2 min-h-11 focus-ring ${active ? "tab-active font-semibold" : ""}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile: bottom dock */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-20 bg-base-100/95 backdrop-blur border-t border-base-300/50 pb-[env(safe-area-inset-bottom)]"
        aria-label="Main navigation"
      >
        <div className="dock dock-md bg-transparent border-0 max-w-lg mx-auto">
          {links.map(({ href, shortLabel, icon: Icon }) => {
            const active =
              pathname === href ||
              (href === "/profile" && pathname.startsWith("/profile"));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`${active ? "dock-active text-primary" : ""} min-h-11 focus-ring`}
              >
                <Icon className="h-5 w-5" aria-hidden />
                <span className="dock-label text-xs">{shortLabel}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
