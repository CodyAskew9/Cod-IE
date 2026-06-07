import { AppShell } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { auth, signOut } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCourseOverview, listCatalogLessons } from "@/lib/catalog-lesson";
import { ProgressStatus, Role } from "@/generated/prisma/enums";
import { redirect } from "next/navigation";

export default async function TeacherDashboardPage() {
  const session = await auth();
  if (
    !session?.user ||
    (session.user.role !== Role.TEACHER &&
      session.user.role !== Role.SCHOOL_ADMIN)
  ) {
    redirect("/login?role=teacher");
  }

  const classes = await db.class.findMany({
    where: { teacherId: session.user.id },
    include: {
      enrollments: { include: { student: true } },
      assignments: true,
    },
    orderBy: { name: "asc" },
  });

  const [lessons, course] = await Promise.all([
    listCatalogLessons(),
    getCourseOverview(),
  ]);
  const lessonMap = new Map(lessons.map((l) => [l.id, l]));

  const allStudentIds = classes.flatMap((c) =>
    c.enrollments.map((e) => e.studentId),
  );

  const allProgress =
    allStudentIds.length > 0
      ? await db.studentProgress.findMany({
          where: { studentId: { in: allStudentIds } },
        })
      : [];

  return (
    <AppShell
      title="Teacher dashboard"
      subtitle={`${session.user.schoolName} · ${session.user.email}`}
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
      {classes.length === 0 ? (
        <p className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-amber-900">
          No classes yet. Run the database seed to load the demo class.
        </p>
      ) : (
        <div className="space-y-8">
          {classes.map((classroom) => (
            <section
              key={classroom.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <div className="mb-4 flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {classroom.name}
                  </h2>
                  <p className="text-sm text-slate-600">
                    Grade {classroom.grade} · Class code:{" "}
                    <code className="rounded bg-indigo-50 px-2 py-0.5 font-mono font-bold text-indigo-800">
                      {classroom.joinCode}
                    </code>
                  </p>
                </div>
                <div className="text-sm text-slate-500">
                  {classroom.enrollments.length} student
                  {classroom.enrollments.length === 1 ? "" : "s"}
                </div>
              </div>

              <div className="mb-4">
                <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                  Assigned lessons
                </h3>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {classroom.assignments.map((a) => {
                    const lesson = lessonMap.get(a.lessonId);
                    return (
                      <li
                        key={a.id}
                        className="rounded-lg bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-900"
                      >
                        {lesson?.title ?? a.lessonId}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[480px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2 pr-4 font-semibold">Student</th>
                      {classroom.assignments.map((a) => {
                        const lesson = lessonMap.get(a.lessonId);
                        return (
                          <th key={a.id} className="py-2 pr-4 font-semibold">
                            {lesson?.title ?? a.lessonId}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {classroom.enrollments.length === 0 ? (
                      <tr>
                        <td colSpan={99} className="py-4 text-slate-500">
                          No students have joined yet. Share the class code with
                          your class.
                        </td>
                      </tr>
                    ) : (
                      classroom.enrollments.map(({ student }) => (
                        <tr key={student.id} className="border-b border-slate-100">
                          <td className="py-3 pr-4 font-medium text-slate-900">
                            {student.nickname ?? "—"}
                          </td>
                          {classroom.assignments.map((a) => {
                            const lesson = lessonMap.get(a.lessonId);
                            const total = lesson?.stepCount ?? 0;
                            const done = allProgress.filter(
                              (p) =>
                                p.studentId === student.id &&
                                p.lessonId === a.lessonId &&
                                p.status === ProgressStatus.COMPLETED,
                            ).length;
                            const pct =
                              total > 0 ? Math.round((done / total) * 100) : 0;

                            return (
                              <td key={a.id} className="py-3 pr-4">
                                <span
                                  className={
                                    pct === 100
                                      ? "text-emerald-700 font-semibold"
                                      : "text-slate-700"
                                  }
                                >
                                  {pct}%
                                </span>
                                <span className="text-slate-400 text-xs ml-1">
                                  ({done}/{total})
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}

      <section className="mt-10 rounded-2xl border border-dashed border-slate-300 p-6">
        <h2 className="font-bold text-slate-900">{course.title}</h2>
        <p className="mt-1 text-sm text-slate-600">{course.description}</p>
        <p className="mt-2 text-xs text-slate-500">
          {lessons.length} Trinket lessons in{" "}
          <code className="text-xs">lessons_in_html/</code>
        </p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {lessons.map((lesson) => (
            <li
              key={lesson.id}
              className="rounded-xl bg-slate-50 px-4 py-3 text-sm"
            >
              <span className="font-semibold text-slate-900">{lesson.title}</span>
              <span className="text-slate-500"> · {lesson.unit}</span>
            </li>
          ))}
        </ul>
      </section>
    </AppShell>
  );
}
