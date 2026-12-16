import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import type { Database } from "@/lib/types/database";
import { getSupabasePublicEnv } from "@/lib/env";
import type { CookieToSet } from "@/lib/supabase/cookie-types";

/** Reachable without a session. */
const PUBLIC_PATHS = ["/login", "/offline"];

/**
 * Refreshes the auth session, forwards cookies on the response, and sends
 * signed-out visitors to `/login`. Call from root `middleware.ts`.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });
  const { url, anonKey } = getSupabasePublicEnv();

  const supabase = createServerClient<Database>(url, anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.includes(pathname);

  let redirectTo: string | null = null;
  if (!user && !isPublic) redirectTo = "/login";
  else if (user && pathname === "/login") redirectTo = "/dashboard";
  if (!redirectTo) return supabaseResponse;

  const target = request.nextUrl.clone();
  target.pathname = redirectTo;
  target.search = "";
  const redirectResponse = NextResponse.redirect(target);
  // Keep any refreshed session cookies on the redirect.
  supabaseResponse.cookies
    .getAll()
    .forEach((cookie) => redirectResponse.cookies.set(cookie));
  return redirectResponse;
}
