import Link from "next/link";
import { Rocket } from "@/components/Logo";
import { SITE } from "@/lib/site";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <div className="mx-auto inline-block rotate-[135deg] opacity-80">
          <Rocket size={80} />
        </div>
        <p className="eyebrow mt-8">404</p>
        <h1 className="mt-3 font-display text-4xl font-extrabold text-ink">{SITE.notFound.title}</h1>
        <p className="mx-auto mt-3 max-w-md text-sub">{SITE.notFound.line}</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/" className="btn btn-primary">
            {SITE.notFound.home}
          </Link>
          <Link href="/start" className="btn btn-ghost">
            {SITE.nav.cta}
          </Link>
        </div>
      </div>
    </main>
  );
}
