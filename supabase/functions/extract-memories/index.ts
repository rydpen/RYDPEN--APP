import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";

const TOOL = {
  type: "function",
  function: {
    name: "submit_memories",
    description: "Extract durable, useful memories about the teacher to remember across sessions.",
    parameters: {
      type: "object",
      properties: {
        memories: {
          type: "array",
          items: {
            type: "object",
            properties: {
              kind: { type: "string", enum: ["fact", "preference", "task", "grading_pattern"] },
              content: { type: "string", description: "1 sentence, written in third person about the teacher (e.g. 'Teaches Grade 5 Maths at Nairobi Academy')." },
              importance: { type: "number", description: "1 (trivia) to 5 (core)." },
            },
            required: ["kind", "content"],
          },
        },
      },
      required: ["memories"],
    },
  },
};

const SYSTEM = `You extract durable memories about a teacher from a chat turn so an AI assistant can remember them later.
RULES:
- Only extract memories that will still matter NEXT WEEK. Skip pleasantries, weather, transient questions.
- "fact": stable info ("Teaches Form 3 Biology at St. Mary's").
- "preference": how they like to work ("Prefers concise feedback in Kiswahili", "Wants rubrics in plain English").
- "task": something they intend to do ("Preparing a Grade 6 Science end-of-term test for next Friday").
- "grading_pattern": observed grading patterns the AI should remember (rare from chat).
- Return at most 3 memories. Skip if nothing notable.
- Each "content" must be a single short sentence in third person, no quotes around it.`;

function fuzzyDup(a: string, b: string) {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").trim();
  const an = norm(a), bn = norm(b);
  if (!an || !bn) return false;
  if (an === bn) return true;
  // Token overlap ratio
  const at = new Set(an.split(/\s+/));
  const bt = new Set(bn.split(/\s+/));
  let inter = 0; for (const x of at) if (bt.has(x)) inter++;
  const ratio = inter / Math.min(at.size, bt.size);
  return ratio > 0.75;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData } = await userClient.auth.getUser();
    if (!userData?.user) return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
    const userId = userData.user.id;

    const body = await req.json().catch(() => ({}));
    const userMessage = String(body?.userMessage || "").slice(0, 4000);
    const aiResponse = String(body?.aiResponse || "").slice(0, 2000);
    if (!userMessage) return new Response(JSON.stringify({ memories: [] }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

    const r = await fetch(LOVABLE_AI_URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: `Teacher said:\n"""${userMessage}"""\n\nAssistant replied:\n"""${aiResponse}"""` },
        ],
        tools: [TOOL],
        tool_choice: { type: "function", function: { name: "submit_memories" } },
      }),
    });
    if (!r.ok) throw new Error(`AI ${r.status}`);
    const json = await r.json();
    const tc = json.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    const parsed = tc ? JSON.parse(tc) : { memories: [] };
    const memories: any[] = Array.isArray(parsed.memories) ? parsed.memories : [];

    if (memories.length === 0) {
      return new Response(JSON.stringify({ memories: [] }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { data: existing } = await admin
      .from("ai_memories")
      .select("id, content, kind")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(60);

    const inserted: any[] = [];
    for (const m of memories.slice(0, 3)) {
      if (!m?.content || !m?.kind) continue;
      const dup = (existing || []).some((e) => fuzzyDup(e.content, m.content));
      if (dup) continue;
      inserted.push({
        user_id: userId,
        kind: m.kind,
        content: String(m.content).slice(0, 400),
        importance: Math.max(1, Math.min(5, Math.round(m.importance ?? 3))),
        metadata: { source: "chat" },
      });
    }
    if (inserted.length) await admin.from("ai_memories").insert(inserted);

    return new Response(JSON.stringify({ saved: inserted.length, memories: inserted }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("extract-memories error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});