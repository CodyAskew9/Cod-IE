import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { PrismaClient, Role } from "../src/generated/prisma/client";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const db = new PrismaClient({ adapter });

function loadHtmlLessonIds(): string[] {
  const coursePath = path.join(process.cwd(), "lessons_in_html", "course.json");
  const course = JSON.parse(fs.readFileSync(coursePath, "utf-8")) as {
    lessons: { slug: string; materials: { slug: string }[] }[];
  };
  return course.lessons.flatMap((unit) =>
    unit.materials.map((m) => `${unit.slug}/${m.slug}`),
  );
}

async function main() {
  await db.studentProgress.deleteMany();
  await db.lessonAssignment.deleteMany();
  await db.enrollment.deleteMany();
  await db.class.deleteMany();
  await db.user.deleteMany();
  await db.school.deleteMany();

  const school = await db.school.create({
    data: {
      name: "Maple Elementary",
      slug: "maple-elementary",
    },
  });

  const teacherPassword = await bcrypt.hash("teacher123", 10);

  const teacher = await db.user.create({
    data: {
      email: "teacher@maple.edu",
      passwordHash: teacherPassword,
      role: Role.TEACHER,
      schoolId: school.id,
    },
  });

  await db.user.create({
    data: {
      email: "admin@maple.edu",
      passwordHash: await bcrypt.hash("admin123", 10),
      role: Role.SCHOOL_ADMIN,
      schoolId: school.id,
    },
  });

  const demoClass = await db.class.create({
    data: {
      name: "Room 12 — Grade 3",
      grade: 3,
      joinCode: "BEEP42",
      schoolId: school.id,
      teacherId: teacher.id,
    },
  });

  const lessonIds = loadHtmlLessonIds();
  await db.lessonAssignment.createMany({
    data: lessonIds.map((lessonId) => ({
      classId: demoClass.id,
      lessonId,
    })),
  });

  console.log("Seed complete:");
  console.log("  Teacher: teacher@maple.edu / teacher123");
  console.log("  Admin:   admin@maple.edu / admin123");
  console.log("  Class join code for students: BEEP42");
  console.log(`  Assigned ${lessonIds.length} Trinket lessons`);
}

main()
  .then(() => db.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await db.$disconnect();
    process.exit(1);
  });
