import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { htmlLessonId, parseHtmlLessonId } from "@/lib/html-lessons";
import { ProgressStatus, Role } from "@/generated/prisma/enums";
import { NextResponse } from "next/server";

function canonicalLessonId(lessonId: string) {
  const parsed = parseHtmlLessonId(lessonId);
  return parsed ? htmlLessonId(parsed.unitSlug, parsed.materialSlug) : lessonId;
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user || session.user.role !== Role.STUDENT) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { lessonId, stepId, score } = body as {
    lessonId?: string;
    stepId?: string;
    score?: number;
  };

  if (!lessonId || !stepId) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  const normalizedLessonId = canonicalLessonId(lessonId);

  await db.studentProgress.upsert({
    where: {
      studentId_lessonId_stepId: {
        studentId: session.user.id,
        lessonId: normalizedLessonId,
        stepId,
      },
    },
    create: {
      studentId: session.user.id,
      lessonId: normalizedLessonId,
      stepId,
      status: ProgressStatus.COMPLETED,
      score: score ?? null,
    },
    update: {
      status: ProgressStatus.COMPLETED,
      score: score ?? null,
    },
  });

  return NextResponse.json({ ok: true });
}
