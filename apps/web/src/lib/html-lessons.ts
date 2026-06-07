import fs from "fs/promises";
import path from "path";
import { z } from "zod";

const htmlRoot = path.join(process.cwd(), "lessons_in_html");

const htmlCourseSchema = z.object({
  name: z.string(),
  description: z.string(),
  lessons: z.array(
    z.object({
      name: z.string(),
      slug: z.string(),
      materials: z.array(
        z.object({
          name: z.string(),
          slug: z.string(),
        }),
      ),
    }),
  ),
});

export type HtmlCourse = z.infer<typeof htmlCourseSchema>;

export function htmlLessonId(unitSlug: string, materialSlug: string) {
  return `${unitSlug}/${materialSlug}`;
}

export function parseHtmlLessonId(id: string): { unitSlug: string; materialSlug: string } | null {
  const parts = id.split("/");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  return { unitSlug: parts[0], materialSlug: parts[1] };
}

export async function getHtmlCourse(): Promise<HtmlCourse> {
  const raw = await fs.readFile(path.join(htmlRoot, "course.json"), "utf-8");
  return htmlCourseSchema.parse(JSON.parse(raw));
}

export async function resolveHtmlLessonFile(
  unitSlug: string,
  materialSlug: string,
): Promise<string | null> {
  const entries = await fs.readdir(htmlRoot, { withFileTypes: true });
  const unitDir = entries.find(
    (e) => e.isDirectory() && (e.name === unitSlug || e.name.endsWith(`-${unitSlug}`)),
  );
  if (!unitDir) return null;

  const unitPath = path.join(htmlRoot, unitDir.name);
  const files = await fs.readdir(unitPath);
  const htmlFile = files.find(
    (f) =>
      f.endsWith(".html") &&
      (f === `${materialSlug}.html` ||
        f.endsWith(`-${materialSlug}.html`) ||
        f.includes(materialSlug)),
  );
  if (!htmlFile) return null;
  return path.join(unitPath, htmlFile);
}

export async function readHtmlLesson(
  unitSlug: string,
  materialSlug: string,
): Promise<string | null> {
  const filePath = await resolveHtmlLessonFile(unitSlug, materialSlug);
  if (!filePath) return null;
  return fs.readFile(filePath, "utf-8");
}

export async function listHtmlCatalogLessons() {
  const course = await getHtmlCourse();
  const description = course.description.trim();

  return course.lessons.flatMap((unit) =>
    unit.materials.map((material) => ({
      id: htmlLessonId(unit.slug, material.slug),
      title: material.name,
      description,
      unit: unit.name,
      format: "html" as const,
      gradeBand: "g3-4" as const,
      estimatedMinutes: 30,
      stepCount: 1,
    })),
  );
}

export async function getHtmlCatalogLesson(id: string) {
  const parsed = parseHtmlLessonId(id);
  if (!parsed) return null;
  const lessons = await listHtmlCatalogLessons();
  return lessons.find((l) => l.id === id) ?? null;
}

export async function getAllHtmlLessonIds() {
  const lessons = await listHtmlCatalogLessons();
  return lessons.map((l) => l.id);
}
