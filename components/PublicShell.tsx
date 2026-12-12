import { SiteNav, SiteFooter } from "./SiteNav";

// Public pages live in the cream-paper sketchbook (light theme) in both modes.
export function PublicShell({ children, nav = true }: { children: React.ReactNode; nav?: boolean }) {
  return (
    <div data-theme="light" className="flex min-h-screen flex-col bg-paper text-ink">
      {nav && <SiteNav />}
      <main className="relative flex-1 overflow-x-clip">{children}</main>
      {nav && <SiteFooter />}
    </div>
  );
}

// The little "this is an example" flag that rides on every sample number/case study.
export function SampleFlag({ children = "Sample example, not a client result (yet!)" }: { children?: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-dashed border-ink/40 bg-card px-3 py-0.5 font-mono text-[0.6rem] uppercase tracking-[0.18em] text-faint">
      ✏️ {children}
    </span>
  );
}
