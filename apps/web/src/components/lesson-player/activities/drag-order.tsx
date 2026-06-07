"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { dragOrderActivitySchema } from "@/lib/lesson-schema";
import type { z } from "zod";

type Activity = z.infer<typeof dragOrderActivitySchema>;

export function DragOrderActivity({
  activity,
  onComplete,
}: {
  activity: Activity;
  onComplete: (score: number) => void;
}) {
  const [order, setOrder] = useState<string[]>([]);
  const [remaining, setRemaining] = useState<string[]>(() =>
    shuffle([...activity.items]),
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  function pick(item: string) {
    setOrder((o) => [...o, item]);
    setRemaining((r) => r.filter((x) => x !== item));
    setFeedback(null);
  }

  function reset() {
    setOrder([]);
    setRemaining(shuffle([...activity.items]));
    setFeedback(null);
  }

  function check() {
    const correct =
      order.length === activity.correctOrder.length &&
      order.every((v, i) => v === activity.correctOrder[i]);
    if (correct) {
      onComplete(100);
    } else {
      setFeedback("Not quite — try again! Remember: first, next, then.");
      reset();
    }
  }

  return (
    <div className="space-y-6">
      <p className="text-lg font-medium text-slate-800">{activity.prompt}</p>

      <div className="rounded-2xl border-2 border-dashed border-indigo-200 bg-white p-4 min-h-[120px]">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-500">
          Your sequence
        </p>
        {order.length === 0 ? (
          <p className="text-slate-400">Tap cards below to build your order</p>
        ) : (
          <ol className="space-y-2">
            {order.map((item, i) => (
              <li
                key={`${item}-${i}`}
                className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3 font-medium text-indigo-900"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-sm text-white">
                  {i + 1}
                </span>
                {item}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {remaining.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => pick(item)}
            className="rounded-xl border-2 border-amber-200 bg-amber-50 px-4 py-3 text-left font-medium text-amber-950 shadow-sm transition hover:bg-amber-100 active:scale-[0.98]"
          >
            {item}
          </button>
        ))}
      </div>

      {feedback ? (
        <p className="rounded-lg bg-rose-50 px-4 py-2 text-rose-800">{feedback}</p>
      ) : null}

      <div className="flex gap-3">
        <Button
          variant="kid"
          disabled={order.length !== activity.items.length}
          onClick={check}
        >
          Check my order
        </Button>
        {order.length > 0 ? (
          <Button variant="ghost" onClick={reset}>
            Start over
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
