import type { Metadata } from "next";
import { PublicShell, SampleFlag } from "@/components/PublicShell";
import { Reveal } from "@/components/Reveal";
import { InsideDemo } from "@/components/InsideDemo";
import { StepMarker } from "@/components/LaunchPass";
import { Underline, Note } from "@/components/Sketch";

export const metadata: Metadata = {
  title: "Inside the portal · Messy Launch",
  description: "Click around a sample client portal. Watch a video once and it's checked off everywhere.",
};

export default function InsidePage() {
  return (
    <PublicShell>
      <section className="paper-ruled">
        <div className="mx-auto max-w-6xl px-6 pb-20 pt-12">
          <Reveal>
            <SampleFlag>Sample portal for an example client</SampleFlag>
            <h1 className="mt-4 font-display text-5xl font-extrabold leading-[1.05] tracking-tight">
              Here&apos;s{" "}
              <span className="relative inline-block">
                your portal
                <Underline className="absolute -bottom-2 left-0 h-4 w-full" />
              </span>
              . Go ahead, click stuff!
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-sub">
              Every to-do comes with just the videos you need for it. Watch one{" "}
              <span className="marker">once</span> and it&apos;s checked off in your course, in every project, and in
              every to-do that uses it. No watching the same thing twice. Ever!
            </p>
          </Reveal>
          <StepMarker id="portal" />
          <div className="relative mt-10">
            <div className="absolute -top-6 right-2 z-10 hidden rotate-3 md:block">
              <Note>try ticking &quot;Shooting job photos&quot; → it ticks in BOTH projects ✨</Note>
            </div>
            <InsideDemo />
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
