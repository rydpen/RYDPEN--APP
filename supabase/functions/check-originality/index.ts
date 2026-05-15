import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const LOVABLE_AI_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const NVIDIA_AI_URL = "https://integrate.api.nvidia.com/v1/chat/completions";

/* ───────────────────────── Text utilities ───────────────────────── */
function normalize(t: string) {
  return t.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
}
function buildShingles(t: string, k = 5) {
  const w = normalize(t).split(" ").filter(Boolean);
  if (w.length < k) return [];
  const out: string[] = [];
  for (let i = 0; i <= w.length - k; i++) out.push(w.slice(i, i + k).join(" "));
  return out;
}
function hashShingle(s: string) {
  let h1 = 0x811c9dc5 >>> 0, h2 = 0xdeadbeef >>> 0;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 16777619) >>> 0;
    h2 = Math.imul(h2 ^ c, 2246822519) >>> 0;
  }
  return (h1 >>> 11) * 0x100000000 + h2;
}
function uniqueHashes(t: string) {
  const s = new Set<number>();
  for (const sh of buildShingles(t)) s.add(hashShingle(sh));
  return Array.from(s);
}
function jaccard(a: Set<number>, b: Set<number>) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  return inter / (a.size + b.size - inter);
}
function findOverlapSnippet(a: string, b: string, minWords = 6) {
  const aw = normalize(a).split(" ").filter(Boolean);
  const bn = normalize(b);
  for (let len = Math.min(25, aw.length); len >= minWords; len--) {
    for (let i = 0; i + len <= aw.length; i++) {
      const w = aw.slice(i, i + len).join(" ");
      if (bn.includes(w)) return w;
    }
  }
  return null;
}

/* ───────────────────── Statistical AI features ───────────────────── */
const HEDGES = ["arguably","perhaps","essentially","fundamentally","notably","crucially","ultimately","therefore","thus","hence","moreover","furthermore","consequently","subsequently","additionally","importantly","interestingly","specifically","particularly","generally","typically"];
const TRANSITIONS = ["however","moreover","furthermore","additionally","consequently","therefore","thus","in conclusion","in summary","on the other hand","in addition","in contrast","as a result","for instance","for example"];

function computeStats(text: string) {
  const sentences = text.split(/[.!?]+\s/).map((s) => s.trim()).filter((s) => s.length > 2);
  const words = text.toLowerCase().match(/\b[\p{L}']+\b/gu) || [];
  const wordCount = words.length;
  const sentLens = sentences.map((s) => (s.match(/\b[\p{L}']+\b/gu) || []).length).filter((n) => n > 0);
  const mean = sentLens.length ? sentLens.reduce((a, b) => a + b, 0) / sentLens.length : 0;
  const variance = sentLens.length ? sentLens.reduce((a, b) => a + (b - mean) ** 2, 0) / sentLens.length : 0;
  const stdev = Math.sqrt(variance);
  const burstiness = mean > 0 ? stdev / mean : 0; // human writing tends to be more "bursty"

  const uniq = new Set(words).size;
  const ttr = wordCount ? uniq / wordCount : 0; // type-token ratio

  const longWords = words.filter((w) => w.length > 12).length;
  const longRatio = wordCount ? longWords / wordCount : 0;
  const avgWordLen = wordCount ? words.reduce((a, b) => a + b.length, 0) / wordCount : 0;

  const hedgeCount = words.filter((w) => HEDGES.includes(w)).length;
  const hedgeRate = wordCount ? hedgeCount / wordCount : 0;

  const lower = text.toLowerCase();
  let transitionCount = 0;
  for (const t of TRANSITIONS) {
    const re = new RegExp(`\\b${t.replace(/ /g, "\\s+")}\\b`, "g");
    transitionCount += (lower.match(re) || []).length;
  }
  const transitionRate = sentences.length ? transitionCount / sentences.length : 0;

  // 3-gram repetition
  const trigrams = new Map<string, number>();
  for (let i = 0; i + 3 <= words.length; i++) {
    const k = words.slice(i, i + 3).join(" ");
    trigrams.set(k, (trigrams.get(k) || 0) + 1);
  }
  let repeated = 0;
  for (const v of trigrams.values()) if (v > 1) repeated += v - 1;
  const trigramRepeatRate = trigrams.size ? repeated / trigrams.size : 0;

  return {
    word_count: wordCount,
    sentence_count: sentences.length,
    avg_sentence_length: Number(mean.toFixed(2)),
    sentence_length_stdev: Number(stdev.toFixed(2)),
    burstiness: Number(burstiness.toFixed(3)),
    type_token_ratio: Number(ttr.toFixed(3)),
    avg_word_length: Number(avgWordLen.toFixed(2)),
    long_word_ratio: Number(longRatio.toFixed(3)),
    hedge_word_rate: Number(hedgeRate.toFixed(4)),
    transition_rate_per_sentence: Number(transitionRate.toFixed(3)),
    trigram_repeat_rate: Number(trigramRepeatRate.toFixed(3)),
  };
}

/** Heuristic statistical baseline score 0-100 (higher = more AI-like). */
function statsBaseline(s: ReturnType<typeof computeStats>) {
  let score = 50;
  // Low burstiness → AI-like
  if (s.burstiness < 0.35) score += 15;
  else if (s.burstiness < 0.5) score += 8;
  else if (s.burstiness > 0.85) score -= 12;
  // Very high TTR with long sentences → polished AI
  if (s.type_token_ratio > 0.62 && s.avg_sentence_length > 18) score += 10;
  // Heavy transitions / hedges
  if (s.transition_rate_per_sentence > 0.4) score += 8;
  if (s.hedge_word_rate > 0.025) score += 5;
  // Trigram repetition (very low repetition + long sentences = AI; very high = template)
  if (s.trigram_repeat_rate < 0.02 && s.avg_sentence_length > 16) score += 6;
  // Short pieces get pulled toward "uncertain"
  if (s.word_count < 60) score = Math.round(score * 0.7 + 30 * 0.3);
  return Math.max(0, Math.min(100, Math.round(score)));
}

/* ───────────────────── AI calls (Lovable + NVIDIA fallback) ───────────────────── */
const AI_DETECT_TOOL = {
  type: "function",
  function: {
    name: "submit_ai_detection",
    description: "Score how likely the text was generated by an AI language model.",
    parameters: {
      type: "object",
      properties: {
        ai_likelihood: { type: "number", description: "0-100. 0 = clearly human, 100 = clearly AI-generated." },
        verdict: { type: "string", enum: ["likely_human", "mixed", "likely_ai", "highly_likely_ai"] },
        reasons: { type: "array", description: "3-5 short reasons grounded in the text.", items: { type: "string" } },
      },
      required: ["ai_likelihood", "verdict", "reasons"],
    },
  },
};

async function callLovable(apiKey: string, body: any) {
  const r = await fetch(LOVABLE_AI_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`Lovable AI ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

async function callNvidia(apiKey: string, body: any) {
  // NVIDIA NIM endpoint — uses OpenAI-compatible chat completions.
  const r = await fetch(NVIDIA_AI_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`NVIDIA AI ${r.status}: ${(await r.text()).slice(0, 200)}`);
  return r.json();
}

function parseToolCall(json: any): any {
  const tc = json.choices?.[0]?.message?.tool_calls?.[0];
  if (tc?.function?.arguments) {
    try { return JSON.parse(tc.function.arguments); } catch { /* fall through */ }
  }
  const c = json.choices?.[0]?.message?.content || "";
  const m = c.match(/\{[\s\S]*\}/);
  if (m) return JSON.parse(m[0]);
  throw new Error("Could not parse AI detection result");
}

function detectionPrompt(framing: "analytic" | "holistic", stats: any, gradeLevel?: string, subject?: string) {
  const ctx = `Subject: ${subject || "unknown"} · Grade level: ${gradeLevel || "unknown"}`;
  const statBlock = `Pre-computed text statistics:\n${JSON.stringify(stats, null, 2)}`;
  const baseRules = `
You are an expert detector of AI-generated student writing for educational assessments.
You estimate the probability the student's text was produced by a large language model (ChatGPT, Gemini, Claude, etc.).

Calibration rules — be FAIR:
- Short or simple human writing must NOT be auto-flagged.
- A polished essay from an older student is NOT automatically AI; account for the stated grade level.
- Look for: low burstiness (uniform sentence rhythm), generic transitions ("Furthermore, in conclusion"), mechanical perfection, hedged phrasing without commitment, hallucinated specifics, lack of personal voice, lack of natural mistakes a real student would make at this level.
- Look for human signals: idiosyncratic phrasing, mistakes consistent with the grade level, personal anecdotes/voice, varied sentence rhythm, on-topic local references.
- Output ai_likelihood as a calibrated probability 0-100. Map verdict: <25 likely_human, 25-60 mixed, 60-80 likely_ai, >80 highly_likely_ai.
- Provide 3-5 specific, grounded reasons. NO generic restatements.`;
  const framingNote =
    framing === "analytic"
      ? "Use an ANALYTIC pass: weigh each statistical signal individually, then combine."
      : "Use a HOLISTIC pass: judge the writing as a whole reader would, then sanity-check against statistics.";
  return `${baseRules}\n\nFraming: ${framingNote}\n\n${ctx}\n${statBlock}\n\nRespond ONLY by calling submit_ai_detection.`;
}

async function runDetectionPass(opts: {
  lovableKey: string;
  nvidiaKey?: string | null;
  text: string;
  stats: any;
  framing: "analytic" | "holistic";
  gradeLevel?: string;
  subject?: string;
}): Promise<{ ai_likelihood: number; verdict: string; reasons: string[]; via: string }> {
  const { lovableKey, nvidiaKey, text, stats, framing, gradeLevel, subject } = opts;
  const sample = text.length > 6000 ? text.slice(0, 6000) + "\n…[truncated]" : text;
  const messages = [
    { role: "system", content: detectionPrompt(framing, stats, gradeLevel, subject) },
    { role: "user", content: `Analyze this student submission:\n\n"""\n${sample}\n"""` },
  ];

  // Try NVIDIA first when key is available (cheaper). Fall back to Lovable AI on any error.
  if (nvidiaKey) {
    try {
      const json = await callNvidia(nvidiaKey, {
        model: "nvidia/llama-3.1-nemotron-70b-instruct",
        messages: [
          ...messages,
          { role: "system", content: 'Reply ONLY with strict JSON: {"ai_likelihood": <0-100>, "verdict": "likely_human|mixed|likely_ai|highly_likely_ai", "reasons": ["...", "..."]}' },
        ],
        temperature: 0.2,
        max_tokens: 600,
        response_format: { type: "json_object" },
      });
      const parsed = parseToolCall(json);
      return { ...parsed, via: "nvidia" };
    } catch (e) {
      console.warn("NVIDIA detection failed, falling back to Lovable:", e instanceof Error ? e.message : e);
    }
  }

  const json = await callLovable(lovableKey, {
    model: "google/gemini-2.5-pro",
    messages,
    tools: [AI_DETECT_TOOL],
    tool_choice: { type: "function", function: { name: "submit_ai_detection" } },
  });
  const parsed = parseToolCall(json);
  return { ...parsed, via: "lovable" };
}

function deriveVerdict(score: number) {
  if (score < 25) return "likely_human";
  if (score < 60) return "mixed";
  if (score < 80) return "likely_ai";
  return "highly_likely_ai";
}

/* ─────────────────────── Submission text helpers ─────────────────────── */
function extractStudentText(assignment: any, gradingRaw: any): string {
  const parts: string[] = [];
  if (assignment?.text_content) parts.push(String(assignment.text_content));
  const triage = gradingRaw?.triage;
  if (triage?.questions && Array.isArray(triage.questions)) {
    for (const q of triage.questions) if (q?.student_answer) parts.push(String(q.student_answer));
  }
  return parts.join("\n\n").trim();
}

/* ────────────────────────── Main routine ────────────────────────── */
async function runOriginality(
  supabase: any,
  lovableKey: string,
  nvidiaKey: string | null,
  userId: string,
  assignmentId: string,
) {
  const { data: assignment, error: aErr } = await supabase
    .from("assignments")
    .select("id, title, text_content, student_name, subject, grade_level")
    .eq("id", assignmentId)
    .eq("user_id", userId)
    .single();
  if (aErr || !assignment) throw new Error("Assignment not found");

  const { data: grading, error: gErr } = await supabase
    .from("grading_results")
    .select("id, raw_response")
    .eq("assignment_id", assignmentId)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (gErr) throw gErr;
  if (!grading) throw new Error("Grading result not found");

  const studentText = extractStudentText(assignment, grading.raw_response);
  const wordCount = studentText.split(/\s+/).filter(Boolean).length;

  if (wordCount < 25) {
    await supabase
      .from("grading_results")
      .update({
        ai_likelihood: null,
        ai_reasons: null,
        ai_confidence: "low",
        ai_pass_scores: null,
        plagiarism_score: null,
        plagiarism_matches: [],
        originality_checked_at: new Date().toISOString(),
        originality_note: "Not enough text to analyze (need ~25+ words).",
      })
      .eq("id", grading.id);
    return { skipped: true, reason: "Not enough text" };
  }

  // ── Plagiarism (own corpus shingle scan) ──
  const newHashes = uniqueHashes(studentText);
  const newSet = new Set(newHashes);

  await supabase.from("submission_shingles").delete().eq("assignment_id", assignmentId);
  if (newHashes.length > 0) {
    const CHUNK = 500;
    for (let i = 0; i < newHashes.length; i += CHUNK) {
      const rows = newHashes.slice(i, i + CHUNK).map((h) => ({
        user_id: userId, assignment_id: assignmentId, shingle_hash: h,
      }));
      const { error } = await supabase.from("submission_shingles").insert(rows);
      if (error) console.warn("shingle insert error:", error.message);
    }
  }

  let plagiarism_matches: any[] = [];
  let plagiarism_score = 0;
  if (newHashes.length > 0) {
    const lookup = newHashes.slice(0, 1000);
    const { data: matches } = await supabase
      .from("submission_shingles")
      .select("assignment_id, shingle_hash")
      .eq("user_id", userId)
      .neq("assignment_id", assignmentId)
      .in("shingle_hash", lookup);

    if (matches && matches.length) {
      const byA: Record<string, Set<number>> = {};
      for (const m of matches) {
        if (!byA[m.assignment_id]) byA[m.assignment_id] = new Set();
        byA[m.assignment_id].add(Number(m.shingle_hash));
      }
      const candidateIds = Object.keys(byA);
      const scored: { assignment_id: string; similarity: number }[] = [];
      for (const aid of candidateIds) {
        const { data: full } = await supabase
          .from("submission_shingles").select("shingle_hash").eq("assignment_id", aid);
        const otherSet = new Set<number>((full || []).map((r: any) => Number(r.shingle_hash)));
        scored.push({ assignment_id: aid, similarity: jaccard(newSet, otherSet) });
      }
      scored.sort((a, b) => b.similarity - a.similarity);
      const top = scored.filter((s) => s.similarity >= 0.15).slice(0, 3);
      if (top.length) {
        const { data: meta } = await supabase
          .from("assignments")
          .select("id, title, student_name, text_content")
          .in("id", top.map((t) => t.assignment_id));
        const metaMap: Record<string, any> = {};
        for (const m of meta || []) metaMap[m.id] = m;
        plagiarism_matches = top.map((t) => {
          const m = metaMap[t.assignment_id] || {};
          return {
            assignment_id: t.assignment_id,
            title: m.title || "Untitled",
            student_name: m.student_name || null,
            similarity: Math.round(t.similarity * 100),
            snippet: m.text_content ? findOverlapSnippet(studentText, m.text_content) || "" : "",
          };
        });
        plagiarism_score = plagiarism_matches[0].similarity;
      }
    }
  }

  // ── AI detection: 2-pass + statistical baseline ──
  const stats = computeStats(studentText);
  const baseline = statsBaseline(stats);

  let ai_likelihood: number | null = null;
  let ai_reasons: string[] = [];
  let ai_confidence: "low" | "medium" | "high" = "medium";
  let aiNote = "";
  let pass_scores: any = null;

  try {
    const passes = await Promise.allSettled([
      runDetectionPass({ lovableKey, nvidiaKey, text: studentText, stats, framing: "analytic", gradeLevel: assignment.grade_level, subject: assignment.subject }),
      runDetectionPass({ lovableKey, nvidiaKey, text: studentText, stats, framing: "holistic", gradeLevel: assignment.grade_level, subject: assignment.subject }),
    ]);
    const ok = passes
      .filter((p) => p.status === "fulfilled")
      .map((p) => (p as PromiseFulfilledResult<any>).value);

    if (ok.length === 0) throw new Error((passes[0] as any)?.reason?.message || "All detection passes failed");

    // Final score = weighted blend of model passes + statistical baseline
    const modelAvg = ok.reduce((a, b) => a + b.ai_likelihood, 0) / ok.length;
    const blended = Math.round(modelAvg * 0.75 + baseline * 0.25);
    ai_likelihood = Math.max(0, Math.min(100, blended));

    // Confidence: based on inter-pass agreement + sample size
    const spread =
      ok.length === 2 ? Math.abs(ok[0].ai_likelihood - ok[1].ai_likelihood) : 50;
    if (wordCount < 80) ai_confidence = "low";
    else if (spread > 25) ai_confidence = "low";
    else if (spread <= 12 && wordCount >= 150) ai_confidence = "high";
    else ai_confidence = "medium";

    // Merge & dedupe reasons
    const merged = new Map<string, string>();
    for (const p of ok) for (const r of p.reasons || []) {
      const k = r.toLowerCase().slice(0, 60);
      if (!merged.has(k)) merged.set(k, r);
    }
    ai_reasons = Array.from(merged.values()).slice(0, 5);

    pass_scores = {
      stats,
      baseline,
      passes: ok.map((p) => ({ framing: undefined, via: p.via, score: p.ai_likelihood, verdict: p.verdict })),
      final_verdict: deriveVerdict(ai_likelihood),
      confidence: ai_confidence,
    };
  } catch (e) {
    aiNote = `AI detection partial: ${e instanceof Error ? e.message : "error"}; using statistical baseline only.`;
    ai_likelihood = baseline;
    ai_reasons = ["Statistical-only fallback (model unavailable)"];
    ai_confidence = "low";
    pass_scores = { stats, baseline, passes: [], final_verdict: deriveVerdict(baseline), confidence: ai_confidence };
    console.warn(aiNote);
  }

  await supabase
    .from("grading_results")
    .update({
      ai_likelihood,
      ai_reasons,
      ai_confidence,
      ai_pass_scores: pass_scores,
      plagiarism_score,
      plagiarism_matches,
      originality_checked_at: new Date().toISOString(),
      originality_note: aiNote || null,
    })
    .eq("id", grading.id);

  return { ai_likelihood, ai_reasons, ai_confidence, plagiarism_score, plagiarism_matches };
}

/* ─────────────────────────── HTTP entry ─────────────────────────── */
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY")!;
    const NVIDIA_API_KEY = Deno.env.get("NVIDIA_API_KEY") || null;
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY missing");

    const authHeader = req.headers.get("Authorization") || "";
    const token = authHeader.replace(/^Bearer\s+/i, "");
    if (!token) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(SUPABASE_URL, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    const { data: userData, error: userErr } = await userClient.auth.getUser();
    if (userErr || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json().catch(() => ({}));
    const assignmentId = body?.assignmentId;
    if (!assignmentId || typeof assignmentId !== "string") {
      return new Response(JSON.stringify({ error: "assignmentId required" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(SUPABASE_URL, SERVICE_KEY);
    const result = await runOriginality(adminClient, LOVABLE_API_KEY, NVIDIA_API_KEY, userData.user.id, assignmentId);

    return new Response(JSON.stringify({ result }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("check-originality error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});