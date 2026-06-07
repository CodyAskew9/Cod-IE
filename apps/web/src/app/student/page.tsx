import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { encodeLessonPath, listCatalogLessons } from "@/lib/catalog-lesson";
import { htmlLessonId, parseHtmlLessonId } from "@/lib/html-lessons";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProgressStatus, Role } from "@/generated/prisma/enums";
import Link from "next/link";
import { redirect } from "next/navigation";

export default async function StudentHomePage() {
  const session = await auth();
  if (!session?.user || session.user.role !== Role.STUDENT) {
    redirect("/login?role=student");
  }

  const lessons = await listCatalogLessons();
  const progress = await db.studentProgress.findMany({
    where: { studentId: session.user.id },
  });

  const completedByLesson = new Map<string, number>();
  for (const p of progress) {
    if (p.status === ProgressStatus.COMPLETED) {
      completedByLesson.set(
        p.lessonId,
        (completedByLesson.get(p.lessonId) ?? 0) + 1,
      );
    }
  }

  let assignedLessonIds: string[] = [];
  if (session.user.classId) {
    const assignments = await db.lessonAssignment.findMany({
      where: { classId: session.user.classId },
    });
    assignedLessonIds = assignments.map((a) => a.lessonId);
  }

  const assignedCanonical = assignedLessonIds.map((id) => {
    const parsed = parseHtmlLessonId(id);
    return parsed ? htmlLessonId(parsed.unitSlug, parsed.materialSlug) : id;
  });

  const visibleLessons =
    assignedCanonical.length > 0
      ? lessons.filter((l) => assignedCanonical.includes(l.id))
      : lessons;

  return (
    <AppShell
      title={`Hi, ${session.user.name ?? "coder"}!`}
      subtitle={session.user.schoolName}
      theme="kid"
      actions={
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <Button type="submit" variant="ghost">
            Sign out
          </Button>
        </form>
      }
    >
      <p className="mb-6 text-lg text-slate-700">
        Pick a lesson from your teacher and start coding adventures.
      </p>
      <ul className="grid gap-4 sm:grid-cols-2">
        {visibleLessons.map((lesson) => {
          const done = completedByLesson.get(lesson.id) ?? 0;
          const total = lesson.stepCount;
          const complete = done >= total;

          return (
            <li
              key={lesson.id}
              className="rounded-2xl border-2 border-white bg-white/90 p-5 shadow-md"
            >
              <div className="mb-2 text-xs font-semibold uppercase text-indigo-600">
                {lesson.unit} · {lesson.gradeBand}
                {lesson.format === "html" ? " · Python" : ""}
              </div>
              <h2 className="text-xl font-bold text-slate-900">{lesson.title}</h2>
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                {lesson.description}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                ~{lesson.estimatedMinutes} min
                {done > 0 ? ` · ${done}/${total} complete` : null}
              </p>
              <Link
                href={`/student/play/${encodeLessonPath(lesson.id)}`}
                className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-indigo-600 px-5 font-semibold text-white hover:bg-indigo-700"
              >
                {complete ? "Open again" : done > 0 ? "Continue" : "Start"}
              </Link>
            </li>
          );
        })}
      </ul>
    </AppShell>
  );
}
