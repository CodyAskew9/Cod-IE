"use client";

import { LessonPlayer } from "@/components/lesson-player/lesson-player";
import type { Lesson } from "@/lib/lesson-schema";

export function PlayLessonClient({
  lesson,
  completedStepIds,
}: {
  lesson: Lesson;
  completedStepIds: string[];
}) {
  return (
    <LessonPlayer
      lesson={lesson}
      completedStepIds={completedStepIds}
      onStepComplete={async (stepId, score) => {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonId: lesson.id,
            stepId,
            score,
          }),
        });
        if (!res.ok) throw new Error("Failed to save progress");
      }}
    />
  );
}
