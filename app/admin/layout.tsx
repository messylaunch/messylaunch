import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "@/lib/auth-actions";
import { AdminNav, AdminNavBar } from "@/components/AdminNav";
import { CallInbox } from "@/components/call/CallInbox";
import { Rocket, Wordmark } from "@/components/Logo";
import { ThemeToggle } from "@/components/Theme";
import { NotificationBell } from "@/components/NotificationBell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-line bg-card/50 p-5 backdrop-blur md:flex">
        <div className="mb-2 flex items-center justify-between">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6">
              <Rocket size={22} />
            </span>
            <Wordmark className="text-lg" />
          </Link>
          <NotificationBell align="left" />
        </div>
        <p className="mb-6 mt-4 font-mono text-[0.62rem] uppercase tracking-[0.3em] text-faint">Mission Control</p>
        <AdminNav />
        <div className="mt-auto space-y-4">
          <div className="flex items-center justify-between rounded-xl border border-line bg-card2/60 px-3 py-2.5">
            <span className="font-mono text-[0.62rem] uppercase tracking-[0.2em] text-faint">Theme</span>
            <ThemeToggle />
          </div>
          <div className="space-y-1.5 text-xs text-faint">
            <Link href="/portal" className="block transition hover:text-accent">→ View as client</Link>
            <Link href="/" className="block transition hover:text-accent">→ Public site</Link>
            <form action={logout}>
              <button className="transition hover:text-err">→ Log out</button>
            </form>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        {/* phones: the sidebar becomes a bar across the top */}
        <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-xl md:hidden">
          <div className="flex items-center justify-between px-4 py-2.5">
            <Link href="/admin" className="flex items-center gap-2">
              <Rocket size={20} />
              <span className="font-mono text-[0.62rem] uppercase tracking-[0.3em] text-faint">Mission Control</span>
            </Link>
            <div className="flex items-center gap-1">
              <ThemeToggle />
              <NotificationBell />
              <form action={logout}>
                <button className="rounded-lg px-2 py-1.5 text-xs text-faint hover:text-err">Log out</button>
              </form>
            </div>
          </div>
          <AdminNavBar />
        </header>
        <main className="p-5 sm:p-6 md:p-10">
          <CallInbox />
          {children}
        </main>
      </div>
    </div>
  );
}
