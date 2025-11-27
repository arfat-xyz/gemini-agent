import authConfig from "@/lib/auth.config";
import NextAuth from "next-auth";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

const authRoutes = [
  "/auth/login",
  "/auth/register",
  "/auth/reset-password",
  "/auth/forget-password",
  "/verify-email",
];

const dashboardRoutes = ["/dashboard"]; // user + admin
const adminRoutes = ["/admin"]; // only admin

export default auth(async req => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const role = req.auth?.user?.role;
  const path = nextUrl.pathname;

  const isApiAuthRoute = path.startsWith("/api/auth");
  const isAuthRoute = authRoutes.includes(path);

  const isDashboardRoute = dashboardRoutes.some(route =>
    path.startsWith(route),
  );

  const isAdminRoute = adminRoutes.some(route => path.startsWith(route));

  // Allow API auth routes
  if (isApiAuthRoute) return NextResponse.next();

  // Redirect logged-in users away from auth pages
  if (isAuthRoute) {
    if (isLoggedIn)
      return NextResponse.redirect(new URL("/dashboard", nextUrl));
    return NextResponse.next();
  }

  // --- 🔐 DASHBOARD PROTECTED: user & admin only ---
  if (isDashboardRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }

    if (role !== `ADMIN` && role !== `USER`) {
      return NextResponse.redirect(new URL("/403", nextUrl)); // optional
    }
  }

  // --- 🔐 ADMIN PROTECTED: admin only ---
  if (isAdminRoute) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/auth/login", nextUrl));
    }

    if (role !== `ADMIN`) {
      return NextResponse.redirect(new URL("/403", nextUrl)); // optional
    }
  }

  // Allow all other routes
  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};
