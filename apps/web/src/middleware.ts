import NextAuth from "next-auth";
import { Role } from "@/generated/prisma/enums";
import { authConfig } from "@/lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;
  const isLoggedIn = !!session?.user;

  if (pathname.startsWith("/teacher")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login?role=teacher", req.url));
    }
    if (
      session.user.role !== Role.TEACHER &&
      session.user.role !== Role.SCHOOL_ADMIN
    ) {
      return NextResponse.redirect(new URL("/student", req.url));
    }
  }

  if (pathname.startsWith("/student/play")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/login?role=student", req.url));
    }
    if (session.user.role !== Role.STUDENT) {
      return NextResponse.redirect(new URL("/teacher", req.url));
    }
  }

  if (pathname === "/student" && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login?role=student", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/teacher/:path*", "/student/:path*"],
};
