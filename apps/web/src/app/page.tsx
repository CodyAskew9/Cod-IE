import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="min-h-full flex flex-col bg-gradient-to-br from-indigo-950 via-indigo-900 to-violet-900 text-white">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-4 py-6">
        <span className="text-xl font-bold tracking-tight">Cod-IE</span>
        <nav className="flex gap-3">
          <Link
            href="/login?role=teacher"
            className="rounded-lg px-4 py-2 text-sm font-medium text-indigo-100 hover:bg-white/10"
          >
            Teachers
          </Link>
          <Link
            href="/login?role=student"
            className="rounded-lg bg-white px-4 py-2 text-sm font-semibold text-indigo-900 hover:bg-indigo-50"
          >
            Students
          </Link>
        </nav>
      </header>

      <main className="mx-auto flex flex-1 w-full max-w-5xl flex-col items-center justify-center px-4 py-16 text-center">
        <p className="mb-4 rounded-full bg-white/10 px-4 py-1 text-sm font-medium text-indigo-200">
          Coding education for grades 2–5 · Built for schools
        </p>
        <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
          Teach computational thinking with lessons you design
        </h1>
        <p className="mt-6 max-w-xl text-lg text-indigo-100">
          Cod-IE helps elementary teachers deliver engaging, step-by-step coding
          lessons—with class progress schools can trust.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/login?role=teacher">
            <Button variant="secondary" className="min-w-[160px]">
              Teacher sign in
            </Button>
          </Link>
          <Link href="/login?role=student">
            <Button variant="kid" className="min-w-[160px]">
              Student join class
            </Button>
          </Link>
        </div>

        <div className="mt-20 grid w-full max-w-3xl gap-6 text-left sm:grid-cols-3">
          {[
            {
              title: "Your curriculum",
              body: "Lessons live as structured JSON you control—versioned and school-ready.",
            },
            {
              title: "Kid-first player",
              body: "Drag-order and quiz activities tuned for grades 2–5, not a pro IDE.",
            },
            {
              title: "Class visibility",
              body: "Teachers see who is stuck and who finished—per lesson, per student.",
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl bg-white/10 p-5 backdrop-blur border border-white/10"
            >
              <h2 className="font-bold text-white">{card.title}</h2>
              <p className="mt-2 text-sm text-indigo-100">{card.body}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-indigo-300">
        Demo: teacher@maple.edu · class code BEEP42 · Python basics course
      </footer>
    </div>
  );
}
