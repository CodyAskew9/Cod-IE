import { z } from "zod";

export const gradeBandSchema = z.enum(["g2", "g3-4", "g5"]);

export const dragOrderActivitySchema = z.object({
  type: z.literal("drag_order"),
  prompt: z.string(),
  items: z.array(z.string()).min(2),
  correctOrder: z.array(z.string()),
});

export const multipleChoiceActivitySchema = z.object({
  type: z.literal("multiple_choice"),
  prompt: z.string(),
  options: z
    .array(
      z.object({
        id: z.string(),
        label: z.string(),
        imageEmoji: z.string().optional(),
      }),
    )
    .min(2),
  correctOptionId: z.string(),
});

export const activitySchema = z.discriminatedUnion("type", [
  dragOrderActivitySchema,
  multipleChoiceActivitySchema,
]);

const baseStepSchema = z.object({
  id: z.string(),
  title: z.string(),
});

export const hookStepSchema = baseStepSchema.extend({
  kind: z.literal("hook"),
  body: z.string(),
  emoji: z.string().optional(),
});

export const teachStepSchema = baseStepSchema.extend({
  kind: z.literal("teach"),
  body: z.string(),
  tip: z.string().optional(),
});

export const activityStepSchema = baseStepSchema.extend({
  kind: z.literal("activity"),
  activity: activitySchema,
});

export const quizStepSchema = baseStepSchema.extend({
  kind: z.literal("quiz"),
  activity: multipleChoiceActivitySchema,
});

export const reflectStepSchema = baseStepSchema.extend({
  kind: z.literal("reflect"),
  prompt: z.string(),
  choices: z.array(z.object({ id: z.string(), emoji: z.string(), label: z.string() })),
});

export const stepSchema = z.discriminatedUnion("kind", [
  hookStepSchema,
  teachStepSchema,
  activityStepSchema,
  quizStepSchema,
  reflectStepSchema,
]);

export const lessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  gradeBand: gradeBandSchema,
  estimatedMinutes: z.number().int().positive(),
  standards: z.array(z.string()).optional(),
  unit: z.string(),
  steps: z.array(stepSchema).min(1),
});

export const courseManifestSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  lessons: z.array(z.string()),
});

export type Lesson = z.infer<typeof lessonSchema>;
export type LessonStep = z.infer<typeof stepSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type GradeBand = z.infer<typeof gradeBandSchema>;
