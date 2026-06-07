"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { multipleChoiceActivitySchema } from "@/lib/lesson-schema";
import type { z } from "zod";

type Activity = z.infer<typeof multipleChoiceActivitySchema>;

export function MultipleChoiceActivity({
  activity,
  onComplete,
}: {
  activity: Activity;
  onComplete: (score: number) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  function submit() {
    if (!selected) return;
    if (selected === activity.correctOptionId) {
      onComplete(100);
    } else {
      setFeedback("Try again — read the question one more time.");
      setSelected(null);
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-lg font-medium text-slate-800">{activity.prompt}</p>
      <div className="grid gap-3 sm:grid-cols-1">
        {activity.options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => {
              setSelected(opt.id);
              setFeedback(null);
            }}
            className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left transition active:scale-[0.99] ${
              selected === opt.id
                ? "border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200"
                : "border-slate-200 bg-white hover:border-indigo-200"
            }`}
          >
            {opt.imageEmoji ? (
              <span className="text-3xl" aria-hidden>
                {opt.imageEmoji}
              </span>
            ) : null}
            <span className="font-medium text-slate-900">{opt.label}</span>
          </button>
        ))}
      </div>
      {feedback ? (
        <p className="rounded-lg bg-rose-50 px-4 py-2 text-rose-800">{feedback}</p>
      ) : null}
      <Button variant="kid" disabled={!selected} onClick={submit}>
        Submit answer
      </Button>
    </div>
  );
}
