import { AppShell } from "@/components/layout/app-shell";
import { PlayLessonClient } from "@/app/student/play/[[...slug]]/play-lesson-client";
import { HtmlLessonViewer } from "@/components/lesson-player/html-lesson-viewer";
import {
  decodeLessonPath,
  getCatalogLesson,
  getJsonLesson,
} from "@/lib/catalog-lesson";
import { parseHtmlLessonId } from "@/lib/html-lessons";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProgressStatus, Role } from "@/generated/prisma/enums";
import { notFound, redirect } from "next/navigation";

export default async function PlayLessonPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug = [] } = await params;
  const lessonId = decodeLessonPath(slug);

  const session = await auth();
  if (!session?.user || session.user.role !== Role.STUDENT) {
    redirect("/login?role=student");
  }

  const catalog = await getCatalogLesson(lessonId);
  if (!catalog) notFound();

  const progress = await db.studentProgress.findMany({
    where: {
      studentId: session.user.id,
      lessonId,
      status: ProgressStatus.COMPLETED,
    },
  });

  if (catalog.format === "html") {
    const parsed = parseHtmlLessonId(lessonId);
    if (!parsed) notFound();

    const htmlComplete = progress.some((p) => p.stepId === "lesson-complete");

    return (
      <AppShell
        title={catalog.title}
        subtitle={`${catalog.unit} · Trinket lesson`}
        theme="kid"
      >
        <HtmlLessonViewer
          unitSlug={parsed.unitSlug}
          materialSlug={parsed.materialSlug}
          lessonId={lessonId}
          initialComplete={htmlComplete}
        />
      </AppShell>
    );
  }

  const lesson = await getJsonLesson(lessonId);
  if (!lesson) notFound();

  const completedStepIds = progress.map((p) => p.stepId);

  return (
    <AppShell title={lesson.title} subtitle={lesson.description} theme="kid">
      <PlayLessonClient lesson={lesson} completedStepIds={completedStepIds} />
    </AppShell>
  );
}
