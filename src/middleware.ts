import { updateSession } from "@/utils/supabase/middleware";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";
import { NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import { isOnboardingCompleted } from "@/lib/profile/optionalProfile";

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  // 1. Run next-intl middleware to handle locale redirects and get the base response
  const response = intlMiddleware(request);

  // 2. Run Supabase session update (copies cookies to response)
  const supabaseResponse = await updateSession(request, response);

  const protectedPathPattern =
    /^\/(en|ko)\/(dashboard|create|templates|settings|subscription|editor)(\/|$)/;
  const onboardingPathPattern = /^\/(en|ko)\/onboarding(\/|$)/;
  const match = request.nextUrl.pathname.match(protectedPathPattern);

  if (match && !onboardingPathPattern.test(request.nextUrl.pathname)) {
    const locale = match[1] as "en" | "ko";
    const supabaseUrl =
      process.env.NEXT_PUBLIC_SUPABASE_URL || "https://dummy-project.supabase.co";
    const supabaseKey =
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "dummy_key";

    if (
      supabaseUrl &&
      supabaseKey &&
      supabaseUrl !== "https://your-project-id.supabase.co"
    ) {
      const supabase = createServerClient(supabaseUrl, supabaseKey, {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            );
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      });

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user && !isOnboardingCompleted(user.user_metadata)) {
        return NextResponse.redirect(new URL(`/${locale}/onboarding`, request.url));
      }
    }
  }

  // 3. Simple Route Protection (Mockup logic, real protection involves checking session in updateSession or here)
  // For strict middleware protection, we usually check supabase.auth.getUser() inside updateSession and redirect if needed.
  // However, updating session in middleware is mainly for cookie refreshing.
  // We will rely on layout/page level checks (like in dashboard/page.tsx) or RLS for data.
  // But if we want to redirect unauthenticated users away from /dashboard immediately:
  // (Adding this logic requires reading the hook response or doing a check here)

  return supabaseResponse;
}

export const config = {
  // Match all pathnames except for
  // - API routes
  // - auth routes (handled by root route handlers)
  // - _next (static files)
  // - _vercel (Vercel internals)
  // - Static files (e.g. favicon.ico, sitemap.xml, robots.txt, etc.)
  matcher: ["/((?!api|auth|_next|_vercel|.*\\..*).*)"],
};
