import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";

/**
 * Cookie-based Supabase client for the admin area (Server Components + Actions).
 * Uses the anon key; the session lives in httpOnly-ish cookies managed by @supabase/ssr.
 */
export async function supabaseAuth() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) {
            cookieStore.set(name, value, options);
          }
        } catch {
          /* called from a Server Component render — middleware/actions handle refresh */
        }
      },
    },
  });
}

/** Returns the signed-in user, or null. Never trusts the client. */
export async function currentAdmin() {
  const sb = await supabaseAuth();
  if (!sb) return null;
  const {
    data: { user },
  } = await sb.auth.getUser();
  return user ?? null;
}
