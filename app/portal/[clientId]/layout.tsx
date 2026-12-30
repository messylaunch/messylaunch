import Link from "next/link";
import { requireClientAccess } from "@/lib/auth";
import { logout } from "@/lib/auth-actions";
import { Rocket, Wordmark } from "@/components/Logo";
import { ThemeToggle } from "@/components/Theme";
import { NotificationBell } from "@/components/NotificationBell";
import { TalkNow } from "@/components/call/TalkNow";
import { db } from "@/lib/db";
import { isSample } from "@/lib/sample";
import { SampleBanner } from "@/components/admin/SampleBanner";

export default async function PortalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ clientId: string }>;
}) {
  const { clientId } = await params;
  const viewer = await requireClientAccess(clientId);
  // the owner looking at the sample client: say so on every screen
  const sample = viewer.role === "ADMIN" && isSample((await db.client.findUnique({ where: { id: clientId }, select: { user: { select: { email: true } } } }))?.user.email);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3.5 sm:px-6">
          <Link href="/" className="group flex items-center gap-2.5">
            <span className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:rotate-6">
              <Rocket size={20} />
            </span>
            <Wordmark />
          </Link>
          <span className="chip !hidden font-mono uppercase tracking-[0.2em] sm:!inline-flex">Client Portal</span>
          <div className="ml-auto flex items-center gap-3">
            {viewer.role === "ADMIN" && (
              <Link href="/portal" className="text-sm text-sub transition hover:text-ink">
                Switch client
              </Link>
            )}
            <NotificationBell />
            <ThemeToggle />
            <form action={logout}>
              <button className="whitespace-nowrap text-sm text-faint transition hover:text-err">Log out</button>
            </form>
          </div>
        </div>
      </header>
      {sample && <SampleBanner />}
      {children}
      {/* a client can ask for a call right now, whenever their coach has calls switched on */}
      {viewer.role === "CLIENT" && <TalkNow mode="portal" knownName={viewer.name} knownPhone={viewer.client?.phone ?? ""} />}
    </>
  );
}
