import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { Role } from "@/generated/prisma/enums";
import { authConfig } from "@/lib/auth.config";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: "teacher",
      name: "Teacher",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email as string | undefined;
        const password = credentials?.password as string | undefined;
        if (!email || !password) return null;

        const user = await db.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;
        if (user.role !== Role.TEACHER && user.role !== Role.SCHOOL_ADMIN) {
          return null;
        }

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        const school = await db.school.findUniqueOrThrow({
          where: { id: user.schoolId },
        });

        return {
          id: user.id,
          email: user.email,
          name: user.nickname ?? user.email,
          role: user.role,
          schoolId: user.schoolId,
          schoolName: school.name,
        };
      },
    }),
    Credentials({
      id: "student",
      name: "Student",
      credentials: {
        joinCode: { label: "Class code", type: "text" },
        nickname: { label: "Nickname", type: "text" },
      },
      async authorize(credentials) {
        const joinCode = (credentials?.joinCode as string | undefined)
          ?.trim()
          .toUpperCase();
        const nickname = (credentials?.nickname as string | undefined)?.trim();
        if (!joinCode || !nickname || nickname.length < 2) return null;

        const classroom = await db.class.findUnique({
          where: { joinCode },
          include: { school: true },
        });
        if (!classroom) return null;

        let student = await db.user.findFirst({
          where: {
            schoolId: classroom.schoolId,
            role: Role.STUDENT,
            nickname,
          },
        });

        if (!student) {
          student = await db.user.create({
            data: {
              nickname,
              role: Role.STUDENT,
              schoolId: classroom.schoolId,
            },
          });
          await db.enrollment.create({
            data: {
              studentId: student.id,
              classId: classroom.id,
            },
          });
        } else {
          const enrolled = await db.enrollment.findUnique({
            where: {
              studentId_classId: {
                studentId: student.id,
                classId: classroom.id,
              },
            },
          });
          if (!enrolled) {
            await db.enrollment.create({
              data: {
                studentId: student.id,
                classId: classroom.id,
              },
            });
          }
        }

        return {
          id: student.id,
          name: nickname,
          role: Role.STUDENT,
          schoolId: classroom.schoolId,
          schoolName: classroom.school.name,
          classId: classroom.id,
        };
      },
    }),
  ],
});
