import fs from "fs/promises";
import path from "path";
import {
  courseManifestSchema,
  lessonSchema,
  type Lesson,
} from "@/lib/lesson-schema";

const contentDir = path.join(process.cwd(), "content");

export async function getCourseManifest() {
  const raw = await fs.readFile(path.join(contentDir, "course.json"), "utf-8");
  return courseManifestSchema.parse(JSON.parse(raw));
}

export async function getLesson(lessonId: string): Promise<Lesson | null> {
  const filePath = path.join(contentDir, "lessons", `${lessonId}.json`);
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return lessonSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function listLessons(): Promise<Lesson[]> {
  const manifest = await getCourseManifest();
  const lessons = await Promise.all(
    manifest.lessons.map((id) => getLesson(id)),
  );
  return lessons.filter((l): l is Lesson => l !== null);
}

export async function getLessonIds(): Promise<string[]> {
  const manifest = await getCourseManifest();
  return manifest.lessons;
}
