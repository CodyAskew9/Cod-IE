import type { NextAuthConfig } from "next-auth";
import type { Role } from "@/generated/prisma/enums";

declare module "next-auth" {
  interface User {
    role: Role;
    schoolId: string;
    schoolName: string;
    classId?: string;
  }

  interface Session {
    user: {
      id: string;
      role: Role;
      schoolId: string;
      schoolName: string;
      name?: string | null;
      email?: string | null;
      classId?: string;
    };
  }
}

export const authConfig = {
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id!;
        token.role = user.role;
        token.schoolId = user.schoolId;
        token.schoolName = user.schoolName;
        token.classId = user.classId;
      }
      return token;
    },
    async session({ session, token }) {
      return {
        ...session,
        user: {
          id: token.id as string,
          role: token.role as Role,
          schoolId: token.schoolId as string,
          schoolName: token.schoolName as string,
          name: session.user?.name ?? (token.name as string | undefined),
          email: session.user?.email ?? (token.email as string | undefined),
          classId: token.classId as string | undefined,
        },
      };
    },
  },
} satisfies NextAuthConfig;
