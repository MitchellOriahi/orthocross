import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { applyPart, parseVerses, planChapter, type Part, type Verse } from "./sources.ts";

const BodySchema = z.object({
  book: z.string().trim().min(1).max(60),
  chapter: z.number().int().min(1).max(151),
  translation: z.string().trim().max(40).optional(),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

async function fetchPart(part: Part): Promise<Verse[]> {
  const response = await fetch(part.url, {
    headers: { Accept: "application/json", "User-Agent": "OrthoCross/1.0" },
    signal: AbortSignal.timeout(6000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`${part.provider} responded ${response.status}`);
  }
  return applyPart(part, parseVerses(part.provider, await response.json()));
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json({ error: "Invalid request body", verses: [] }, 400);
  }
  const parsed = BodySchema.safeParse(payload);
  if (!parsed.success) return json({ error: parsed.error.flatten().fieldErrors, verses: [] }, 400);
  const { book, chapter, translation } = parsed.data;

  const plan = planChapter(book, chapter, translation);
  if (!plan) return json({ error: "Book not found", verses: [] });

  // Each source in turn; a busy or slow one hands over to the next straight
  // away, and the whole list gets a second pass before giving up.
  let lastError: unknown;
  for (let pass = 0; pass < 2; pass++) {
    for (const parts of plan.attempts) {
      try {
        const verses = (await Promise.all(parts.map(fetchPart))).flat();
        if (verses.length > 0) return json({ verses, translation: plan.translation });
        lastError = new Error("Source returned no verses");
      } catch (error) {
        lastError = error;
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }

  console.error("Error fetching Bible chapter:", book, chapter, translation, lastError);
  return json({ error: lastError instanceof Error ? lastError.message : "Unknown error", verses: [] }, 502);
});
