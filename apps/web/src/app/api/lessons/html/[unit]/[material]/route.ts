import { LESSON_HTML_CSP } from "@/lib/lesson-html-csp";
import { patchLessonHtml } from "@/lib/patch-lesson-html";
import { readHtmlLesson } from "@/lib/html-lessons";
import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ unit: string; material: string }> },
) {
  const { unit, material } = await params;
  const html = await readHtmlLesson(unit, material);
  if (!html) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const patched = await patchLessonHtml(html);

  return new NextResponse(patched, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy": LESSON_HTML_CSP,
    },
  });
}
