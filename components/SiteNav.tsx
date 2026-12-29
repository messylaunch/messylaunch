import Link from "next/link";
import { Rocket, Wordmark } from "./Logo";
import { ThemeToggle } from "./Theme";
import { getSessionUser, homeFor } from "@/lib/auth";
import { SITE } from "@/lib/site";

// `overlay` sits transparently on top of the dark stage (home, /start);
// the default is the sticky bar used on plain pages.
export async function SiteNav({ overlay = false, cta = true }: { overlay?: boolean; cta?: boolean }) {
  const user = await getSessionUser();
  const pill = "btn btn-primary ml-1 whitespace-nowrap !px-4 !py-2 text-xs uppercase tracking-wider";
  return (
    <header
      className={
        overlay
          ? "relative z-20"
          : "sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-xl"
      }
    >
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-3.5 sm:px-8">
        <Link href="/" className="group flex items-center gap-2 text-lg">
          <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6">
            <Rocket size={22} />
          </span>
          <Wordmark />
        </Link>
        <div className="ml-auto flex items-center gap-1 text-sm">
          {!user && (
            <>
              <Link
                href="/login"
                className="whitespace-nowrap rounded-lg px-3 py-2 text-sub transition hover:bg-card2 hover:text-ink"
              >
                {SITE.nav.login}
              </Link>
              {cta && (
                <Link href="/start" className={pill}>
                  {SITE.nav.cta}
                </Link>
              )}
            </>
          )}
          {user?.role === "CLIENT" && (
            <Link href={homeFor(user)} className={pill}>
              My Portal
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/admin" className={pill}>
              Mission Control
            </Link>
          )}
          {/* phones: the toggle lives in the footer, so the bar never overflows */}
          <ThemeToggle className="ml-1 hidden sm:flex" />
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-paper">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div>
          <div className="flex items-center gap-2.5">
            <Rocket size={26} flame />
            <Wordmark className="text-2xl" />
          </div>
          <p className="mt-2 text-sm text-sub">{SITE.tagline}</p>
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          {SITE.footer.pages.map((l) => (
            <Link key={l.href} href={l.href} className="text-sub transition hover:text-accent">
              {l.label}
            </Link>
          ))}
          <Link href="/login" className="text-sub transition hover:text-accent">
            {SITE.nav.login}
          </Link>
          <Link href="/start" className="font-semibold text-ink transition hover:text-accent">
            {SITE.nav.cta} →
          </Link>
          <ThemeToggle />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-line px-5 py-4 font-mono text-[0.65rem] uppercase tracking-[0.3em] text-faint">
        <span>
          {SITE.name} · {SITE.footer.strip}
        </span>
        {SITE.footer.links.map((l) => (
          <Link key={l.href} href={l.href} className="transition hover:text-ink">
            {l.label}
          </Link>
        ))}
      </div>
    </footer>
  );
}
