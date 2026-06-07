"use client";

import { useCallback, useState } from "react";
import { StepRenderer } from "@/components/lesson-player/step-renderer";
import type { Lesson } from "@/lib/lesson-schema";

export function LessonPlayer({
  lesson,
  initialStepIndex = 0,
  completedStepIds = [],
  onStepComplete,
}: {
  lesson: Lesson;
  initialStepIndex?: number;
  completedStepIds?: string[];
  onStepComplete: (stepId: string, score?: number) => Promise<void>;
}) {
  const firstIncomplete = lesson.steps.findIndex(
    (s) => !completedStepIds.includes(s.id),
  );
  const startIndex =
    firstIncomplete >= 0 ? firstIncomplete : initialStepIndex;

  const [stepIndex, setStepIndex] = useState(startIndex);
  const [celebrate, setCelebrate] = useState(false);
  const [saving, setSaving] = useState(false);

  const step = lesson.steps[stepIndex];
  const progress = ((stepIndex + 1) / lesson.steps.length) * 100;
  const isLast = stepIndex >= lesson.steps.length - 1;

  const handleComplete = useCallback(
    async (score?: number) => {
      setSaving(true);
      try {
        await onStepComplete(step.id, score);
        if (isLast) {
          setCelebrate(true);
        } else {
          setStepIndex((i) => i + 1);
        }
      } finally {
        setSaving(false);
      }
    },
    [isLast, onStepComplete, step.id],
  );

  if (celebrate) {
    return (
      <div className="rounded-3xl bg-white p-10 text-center shadow-lg border border-indigo-100">
        <span className="text-6xl block mb-4">🎉</span>
        <h2 className="text-2xl font-bold text-indigo-900">Lesson complete!</h2>
        <p className="mt-2 text-slate-600">
          You finished <strong>{lesson.title}</strong>. Great work!
        </p>
        <a
          href="/student"
          className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-6 font-semibold text-white hover:bg-indigo-700"
        >
          Back to my lessons
        </a>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 flex justify-between text-sm font-medium text-indigo-700">
          <span>
            Step {stepIndex + 1} of {lesson.steps.length}
          </span>
          <span>{lesson.unit}</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-indigo-100">
          <div
            className="h-full rounded-full bg-indigo-500 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="rounded-3xl bg-white p-6 sm:p-10 shadow-lg border border-indigo-50">
        <h2 className="mb-6 text-2xl font-bold text-slate-900">{step.title}</h2>
        {saving ? (
          <p className="text-slate-500">Saving progress…</p>
        ) : (
          <StepRenderer step={step} onComplete={handleComplete} />
        )}
      </div>
    </div>
  );
}
