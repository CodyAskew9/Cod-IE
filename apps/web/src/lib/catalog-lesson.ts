import {
  getHtmlCatalogLesson,
  getHtmlCourse,
  listHtmlCatalogLessons,
} from "@/lib/html-lessons";
import { getLesson, listLessons } from "@/lib/lessons";
import type { GradeBand, Lesson } from "@/lib/lesson-schema";

export type CatalogLesson = {
  id: string;
  title: string;
  description: string;
  unit: string;
  format: "json" | "html";
  gradeBand: GradeBand;
  estimatedMinutes: number;
  stepCount: number;
};

export async function getCourseOverview() {
  const [htmlCourse, jsonLessons] = await Promise.all([
    getHtmlCourse(),
    listLessons(),
  ]);

  return {
    id: "python-basics",
    title: htmlCourse.name,
    description: htmlCourse.description.trim(),
    jsonLessonCount: jsonLessons.length,
  };
}

export async function listCatalogLessons(): Promise<CatalogLesson[]> {
  const [html, json] = await Promise.all([
    listHtmlCatalogLessons(),
    listLessons(),
  ]);

  const jsonCatalog: CatalogLesson[] = json.map((lesson) => ({
    id: lesson.id,
    title: lesson.title,
    description: lesson.description,
    unit: lesson.unit,
    format: "json",
    gradeBand: lesson.gradeBand,
    estimatedMinutes: lesson.estimatedMinutes,
    stepCount: lesson.steps.length,
  }));

  return [...html, ...jsonCatalog];
}

export async function getCatalogLesson(id: string): Promise<CatalogLesson | null> {
  const html = await getHtmlCatalogLesson(id);
  if (html) return html;

  const json = await getLesson(id);
  if (!json) return null;

  return {
    id: json.id,
    title: json.title,
    description: json.description,
    unit: json.unit,
    format: "json",
    gradeBand: json.gradeBand,
    estimatedMinutes: json.estimatedMinutes,
    stepCount: json.steps.length,
  };
}

export async function getJsonLesson(id: string): Promise<Lesson | null> {
  return getLesson(id);
}

export function encodeLessonPath(id: string) {
  return id.split("/").map(encodeURIComponent).join("/");
}

export function decodeLessonPath(segments: string[]) {
  return segments.map(decodeURIComponent).join("/");
}
