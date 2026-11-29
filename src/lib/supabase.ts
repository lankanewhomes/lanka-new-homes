import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (client) return client;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local");
  }

  client = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false }, global: { fetch: uncachedFetch } });
  return client;
}

// Supabase reads go around Next.js's own fetch cache. Next patches the global fetch and, while it prerenders, stores every GET answer
// on disk as base64, one file per URL, shared by all build workers. The "all projects" answer is 3.5 MB (4.7 MB as base64); on
// 2026-11-29 seven Cloudflare builds in a row failed because that copy came back damaged (stretches of the body bit-shifted, the
// mark of misaligned base64), so it was no longer valid JSON and /about stopped the build with "Failed to load projects". A retry
// read the same damaged copy. The data already has its own short sharing (memoizeAsync in lib/retry.ts) and the pages have their own
// `revalidate`, so the fetch cache added nothing here. `_nextOriginalFetch` is the unpatched fetch Next keeps on its patched one;
// outside Next (scripts, tests) it is absent and the normal fetch is used.
const uncachedFetch: typeof fetch = (input, init) => {
  const original = (globalThis.fetch as typeof fetch & { _nextOriginalFetch?: typeof fetch })._nextOriginalFetch ?? globalThis.fetch;
  return original(input, init);
};

// Server-only client using the service_role key — never import this from a
// client component. All reads/writes happen through store files and API
// routes, which run on the server.
//
// Created lazily (on first property access) instead of at module import
// time: Next.js's build-time "collect page data" step imports every route
// module just to inspect its static config, without ever invoking it — so
// a top-level createClient() call turned a missing env var at build time
// into a hard build failure, even for routes that would only ever need
// real credentials at request time. This proxy defers that check until the
// client is actually used.
export const supabaseAdmin: SupabaseClient = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const real = getClient();
    const value = Reflect.get(real, prop);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
