import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProgressStatus, Role } from "@/generated/prisma/enums";
import { NextResponse } from "next/server";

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

  await db.studentProgress.upsert({
    where: {
      studentId_lessonId_stepId: {
        studentId: session.user.id,
        lessonId,
        stepId,
      },
    },
    create: {
      studentId: session.user.id,
      lessonId,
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
