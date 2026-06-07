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

  const patched = html.replace(
    /<head([^>]*)>/i,
    `<head$1><base target="_blank" />`,
  );

  return new NextResponse(patched, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Security-Policy":
        "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'; frame-src https://trinket.io https://*.trinket.io;",
    },
  });
}
