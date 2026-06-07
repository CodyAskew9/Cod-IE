"use client";

import { DragOrderActivity } from "@/components/lesson-player/activities/drag-order";
import { MultipleChoiceActivity } from "@/components/lesson-player/activities/multiple-choice";
import { Button } from "@/components/ui/button";
import type { LessonStep } from "@/lib/lesson-schema";

export function StepRenderer({
  step,
  onComplete,
}: {
  step: LessonStep;
  onComplete: (score?: number) => void;
}) {
  switch (step.kind) {
    case "hook":
      return (
        <div className="text-center space-y-6">
          {step.emoji ? (
            <span className="text-7xl block" role="img" aria-hidden>
              {step.emoji}
            </span>
          ) : null}
          <p className="text-xl leading-relaxed text-slate-800 max-w-lg mx-auto">
            {step.body}
          </p>
          <Button variant="kid" onClick={() => onComplete()}>
            Let&apos;s go!
          </Button>
        </div>
      );

    case "teach":
      return (
        <div className="space-y-6 max-w-lg mx-auto">
          <p className="text-lg leading-relaxed text-slate-800">{step.body}</p>
          {step.tip ? (
            <div className="rounded-xl bg-indigo-50 border border-indigo-100 px-4 py-3 text-indigo-900">
              <span className="font-semibold">Tip: </span>
              {step.tip}
            </div>
          ) : null}
          <Button variant="kid" onClick={() => onComplete()}>
            I&apos;m ready to try
          </Button>
        </div>
      );

    case "activity":
      if (step.activity.type === "drag_order") {
        return (
          <DragOrderActivity
            activity={step.activity}
            onComplete={(score) => onComplete(score)}
          />
        );
      }
      return (
        <MultipleChoiceActivity
          activity={step.activity}
          onComplete={(score) => onComplete(score)}
        />
      );

    case "quiz":
      return (
        <MultipleChoiceActivity
          activity={step.activity}
          onComplete={(score) => onComplete(score)}
        />
      );

    case "reflect":
      return (
        <div className="space-y-6 text-center">
          <p className="text-lg text-slate-800">{step.prompt}</p>
          <div className="flex flex-wrap justify-center gap-3">
            {step.choices.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => onComplete()}
                className="flex flex-col items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-6 py-4 hover:bg-violet-50 active:scale-[0.98]"
              >
                <span className="text-4xl">{c.emoji}</span>
                <span className="font-medium text-slate-800">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      );

    default:
      return null;
  }
}
