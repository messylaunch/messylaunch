// Checkbox list of every course video, grouped by course and module.
// Used in Mission Control to pick "watch first" videos for a task and to pull
// course videos into a project. Checked boxes submit as `lessonIds`.

export type PickerCourse = {
  id: string;
  title: string;
  modules: { id: string; title: string; lessons: { id: string; title: string; bunnyVideoId: string | null }[] }[];
};

export function LessonPicker({
  courses,
  label = "📺 Pick course videos",
  watched,
}: {
  courses: PickerCourse[];
  label?: string;
  watched?: { has(id: string): boolean }; // lessons this client already watched
}) {
  const total = courses.reduce((n, c) => n + c.modules.reduce((m, mod) => m + mod.lessons.length, 0), 0);
  if (!total) return <p className="text-xs text-faint">No course videos yet.</p>;
  return (
    <details className="rounded-lg border border-line bg-card2/60">
      <summary className="cursor-pointer select-none px-3 py-2 text-sm font-semibold text-sub hover:text-ink">{label}</summary>
      <div className="max-h-72 space-y-3 overflow-y-auto border-t border-line px-3 py-3">
        {courses.map((c) => (
          <div key={c.id}>
            <p className="text-xs font-bold uppercase tracking-wider text-faint">{c.title}</p>
            {c.modules.map((m) => (
              <div key={m.id} className="mt-1.5">
                <p className="text-xs text-faint">{m.title}</p>
                <div className="mt-1 space-y-1">
                  {m.lessons.map((l) => (
                    <label key={l.id} className="flex cursor-pointer items-center gap-2 text-sm text-sub hover:text-ink">
                      <input type="checkbox" name="lessonIds" value={l.id} className="accent-[var(--accent)]" />
                      <span>{l.title}</span>
                      {l.bunnyVideoId && <span className="text-xs text-accent">▶</span>}
                      {watched?.has(l.id) && <span className="text-xs text-ok">already watched ✓</span>}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </details>
  );
}
