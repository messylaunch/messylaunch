"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// What the business runs on every day…
const MAIN = [
  { href: "/admin", label: "Dashboard", icon: "🎛️" },
  { href: "/admin/leads", label: "Call requests", icon: "📞" },
  { href: "/admin/clients", label: "Clients", icon: "👥" },
  { href: "/admin/projects", label: "Plans & projects", icon: "🤝" },
  { href: "/admin/script", label: "The script", icon: "🧭" },
  { href: "/admin/settings", label: "Settings", icon: "⚙️" },
];
// …and the rooms that are empty until they're used. Tucked under "More" so an
// empty page isn't the first thing anyone opens.
const MORE = [
  { href: "/admin/courses", label: "Courses", icon: "🎓" },
  { href: "/admin/businesses", label: "Portfolio", icon: "🖼️" },
  { href: "/admin/ai", label: "AI Builder", icon: "✨" },
];
const NAV = [...MAIN, ...MORE];
type Item = (typeof NAV)[number];

const isActive = (n: Item, pathname: string) => (n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href));

function SideLink({ n, active }: { n: Item; active: boolean }) {
  return (
    <Link
      href={n.href}
      className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
        active ? "bg-accent/10 font-semibold text-accent" : "text-sub hover:translate-x-0.5 hover:bg-card2 hover:text-ink"
      }`}
    >
      {active && <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-accent" />}
      <span className={`transition-transform duration-200 ${active ? "" : "group-hover:scale-110"}`}>{n.icon}</span>
      {n.label}
    </Link>
  );
}

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="space-y-1">
      {MAIN.map((n) => (
        <SideLink key={n.href} n={n} active={isActive(n, pathname)} />
      ))}
      <details className="pt-2" open={MORE.some((n) => isActive(n, pathname))}>
        <summary className="cursor-pointer list-none rounded-xl px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-faint transition hover:text-sub [&::-webkit-details-marker]:hidden">
          More
        </summary>
        <div className="mt-1 space-y-1">
          {MORE.map((n) => (
            <SideLink key={n.href} n={n} active={isActive(n, pathname)} />
          ))}
        </div>
      </details>
    </nav>
  );
}

// Phones: the same places, as one row you can swipe.
export function AdminNavBar() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-3 pb-2 [scrollbar-width:none]" aria-label="Mission Control">
      {NAV.map((n) => {
        const active = isActive(n, pathname);
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition ${
              active ? "bg-accent/15 font-semibold text-accent" : "text-sub hover:bg-card2 hover:text-ink"
            }`}
          >
            <span aria-hidden>{n.icon}</span>
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
}
