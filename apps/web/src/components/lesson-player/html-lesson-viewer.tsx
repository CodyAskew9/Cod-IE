"use client";

import { Button } from "@/components/ui/button";
import { useState } from "react";

export function HtmlLessonViewer({
  unitSlug,
  materialSlug,
  lessonId,
  initialComplete,
}: {
  unitSlug: string;
  materialSlug: string;
  lessonId: string;
  initialComplete: boolean;
}) {
  const [complete, setComplete] = useState(initialComplete);
  const [saving, setSaving] = useState(false);
  const src = `/api/lessons/html/${encodeURIComponent(unitSlug)}/${encodeURIComponent(materialSlug)}`;

  async function markComplete() {
    setSaving(true);
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId,
          stepId: "lesson-complete",
          score: 100,
        }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setComplete(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-lg">
        <iframe
          title="Lesson"
          src={src}
          className="h-[min(80vh,900px)] w-full border-0"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white/90 p-4 border border-indigo-100">
        {complete ? (
          <p className="font-semibold text-emerald-700">
            You marked this lesson complete. Nice work!
          </p>
        ) : (
          <p className="text-slate-600">
            When you finish the Trinket activities, tap the button so your teacher
            can see your progress.
          </p>
        )}
        <div className="flex gap-3">
          {!complete ? (
            <Button variant="kid" onClick={markComplete} disabled={saving}>
              {saving ? "Saving…" : "I finished this lesson"}
            </Button>
          ) : null}
          <a
            href="/student"
            className="inline-flex min-h-11 items-center rounded-xl border-2 border-indigo-200 px-5 font-semibold text-indigo-800 hover:bg-indigo-50"
          >
            Back to lessons
          </a>
        </div>
      </div>
    </div>
  );
}
