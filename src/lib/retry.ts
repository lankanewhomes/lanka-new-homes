// The "get everything" Supabase reads (all lands, all projects, all developers) occasionally hit the database's statement timeout
// when many pages are generated at the same time (a Cloudflare build failed on 2026-10-10 with "canceling statement due to
// statement timeout" while prerendering). A short retry makes those reads robust without changing what they return.
//
// 2026-11-29: six Cloudflare builds in a row failed with "Failed to load projects: [{"slug":...": the database answered 200 but the
// 3.5 MB body arrived damaged (parts of it scrambled), so it was not valid JSON, and the Supabase client then hands the whole body
// back as the error message. That is a broken transfer, not a database error, so it is retried like a timeout; and the message is
// cut short so a failed build does not print every listing (with developer contact details) into the build log.
export function isBrokenBody(message: string): boolean {
  return message.length > 300 && /^\s*[[{]/.test(message);
}

export async function retryQuery<T extends { error: { message: string } | null }>(run: () => PromiseLike<T>, attempts = 4): Promise<T> {
  const retryable = (message: string) => /timeout|timed out|fetch failed|ECONNRESET|terminated/i.test(message) || isBrokenBody(message);
  let result = await run();
  for (let attempt = 1; attempt < attempts && result.error && retryable(result.error.message); attempt += 1) {
    await new Promise((resolve) => setTimeout(resolve, 700 * attempt));
    result = await run();
  }
  if (result.error && isBrokenBody(result.error.message)) {
    const { message } = result.error;
    result.error.message = `the database answer arrived damaged and could not be read (${message.length} characters, after ${attempts} tries); it starts: ${message.slice(0, 120)}`;
  }
  return result;
}

// One shared read for a short time. During a build or a traffic spike many pages ask for "all lands" / "all projects" at the same
// moment; each used to be its own database query, and enough of them at once hit the 8 second statement timeout. Concurrent and
// near-in-time callers now share one query. A failed read is never kept, so the next caller tries again.
export function memoizeAsync<T>(load: () => Promise<T>, ttlMs = 20_000): () => Promise<T> {
  let cached: { at: number; promise: Promise<T> } | null = null;
  return () => {
    if (cached && Date.now() - cached.at < ttlMs) return cached.promise;
    const promise = load();
    cached = { at: Date.now(), promise };
    promise.catch(() => {
      if (cached?.promise === promise) cached = null;
    });
    return promise;
  };
}
