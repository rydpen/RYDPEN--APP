import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

<<<<<<< HEAD
// Generate 5-word shingles from text
function generateShingles(text: string, shingleSize: number = 5): string[] {
  const words = text.toLowerCase().trim().split(/\s+/).filter(w => w.length > 0);
  if (words.length < shingleSize) return [];
  
  const shingles: string[] = [];
  for (let i = 0; i <= words.length - shingleSize; i++) {
    const shingle = words.slice(i, i + shingleSize).join(" ");
    shingles.push(shingle);
  }
  return shingles;
}

// Calculate Jaccard similarity between two sets
function jaccardSimilarity(set1: Set<string>, set2: Set<string>): number {
  if (set1.size === 0 || set2.size === 0) return 0;
  
  let intersection = 0;
  set1.forEach(item => {
    if (set2.has(item)) intersection++;
  });
  
  const union = set1.size + set2.size - intersection;
  return union === 0 ? 0 : (intersection / union) * 100;
}

// Extract overlapping snippet
function extractOverlapSnippet(text1: string, text2: string, shingles: string[], maxLength: number = 100): string {
  for (const shingle of shingles) {
    const idx = text1.indexOf(shingle);
    if (idx !== -1) {
      const start = Math.max(0, idx - 20);
      const end = Math.min(text1.length, idx + shingle.length + 20);
      return text1.substring(start, end).trim();
    }
  }
  return "";
}

// Statistical text analysis for AI detection
function analyzeTextStatistics(text: string): {
  burstiness: number;
  typeTokenRatio: number;
  hedgeWordCount: number;
  transitionWordDensity: number;
  trigramRepetition: number;
  avgWordLength: number;
  avgSentenceLength: number;
} {
  const words = text.toLowerCase().split(/\s+/).filter(w => w.length > 0);
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
  
  const hedgeWords = ["seems", "appears", "might", "could", "may", "arguably", "somewhat", "relatively", "fairly", "rather"];
  const transitionWords = ["however", "therefore", "thus", "furthermore", "moreover", "additionally", "consequently", "meanwhile", "subsequently"];
  
  const uniqueWords = new Set(words);
  const typeTokenRatio = words.length > 0 ? (uniqueWords.size / words.length) * 100 : 0;
  
  const sentenceLengths = sentences.map(s => s.split(/\s+/).length);
  const avgSentenceLength = sentenceLengths.length > 0 ? sentenceLengths.reduce((a, b) => a + b, 0) / sentenceLengths.length : 0;
  
  const variance = sentenceLengths.length > 0
    ? sentenceLengths.reduce((sum, len) => sum + Math.pow(len - avgSentenceLength, 2), 0) / sentenceLengths.length
    : 0;
  const burstiness = Math.sqrt(variance);
  
  const hedgeWordCount = words.filter(w => hedgeWords.includes(w)).length;
  const transitionWordCount = words.filter(w => transitionWords.includes(w)).length;
  const transitionWordDensity = words.length > 0 ? (transitionWordCount / words.length) * 100 : 0;
  
  // Count repeated trigrams
  const trigrams = new Map<string, number>();
  for (let i = 0; i < words.length - 2; i++) {
    const trigram = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
    trigrams.set(trigram, (trigrams.get(trigram) || 0) + 1);
  }
  
  let trigramRepetition = 0;
  trigrams.forEach(count => {
    if (count > 1) trigramRepetition += count - 1;
  });
  
  const avgWordLength = words.length > 0 ? words.reduce((sum, w) => sum + w.length, 0) / words.length : 0;
  
  return {
    burstiness,
    typeTokenRatio,
    hedgeWordCount,
    transitionWordDensity,
    trigramRepetition,
    avgWordLength,
    avgSentenceLength,
  };
}

// Score based on statistical analysis
function getStatisticalScore(stats: ReturnType<typeof analyzeTextStatistics>): number {
  let score = 50; // baseline
  
  // High type-token ratio suggests human writing (good vocabulary)
  if (stats.typeTokenRatio > 60) score += 5;
  else if (stats.typeTokenRatio < 40) score -= 5;
  
  // Natural burstiness in sentence length (variation)
  if (stats.burstiness > 3 && stats.burstiness < 8) score += 5;
  else if (stats.burstiness < 1 || stats.burstiness > 12) score -= 5;
  
  // Some hedge words are natural in academic writing
  if (stats.hedgeWordCount > 2) score += 3;
  
  // Transition words show structure (natural in human writing)
  if (stats.transitionWordDensity > 2) score += 5;
  
  // High trigram repetition suggests AI (copying patterns)
  if (stats.trigramRepetition > 5) score -= 10;
  
  // Average word length (AI often uses longer words)
  if (stats.avgWordLength > 5.5) score -= 3;
  
  // Natural sentence length variation
  if (stats.avgSentenceLength > 20) score -= 3;
  
  return Math.max(0, Math.min(100, score));
}

=======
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
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
<<<<<<< HEAD
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const NVIDIA_API_KEY = Deno.env.get("NVIDIA_API_KEY");
    
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const body = await req.json();
    const { text, assignmentId } = body;

    // Validate text length (minimum 25 words)
    const wordCount = text.trim().split(/\s+/).filter((w: string) => w.length > 0).length;
    if (wordCount < 25) {
      return new Response(
        JSON.stringify({
          error: "Not enough text to analyze (need ~25+ words).",
          wordCount,
          minRequired: 25,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let aiScore = 50;
    let aiConfidence = "low";
    let aiReasons: string[] = [];
    let passScores: Record<string, unknown> = {};

    try {
      // --- AI LIKELIHOOD DETECTION: First Pass (Analytical) ---
      const analyticResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [
            {
              role: "system",
              content: `You are an expert AI detection system. Analyze whether the given text was written by an AI or a human. Consider writing patterns, consistency, coherence, and linguistic markers. Respond with valid JSON.`,
            },
            {
              role: "user",
              content: `Analyze this text for AI characteristics:\n\n${text}\n\nRespond with JSON: {"score": <0-100>, "confidence": "<low|medium|high>", "reasons": ["reason1", "reason2"]}`,
            },
          ],
        }),
      });

      if (analyticResponse.ok) {
        const analyticData = await analyticResponse.json();
        const content = analyticData.choices?.[0]?.message?.content || "{}";
        const cleanedContent = content.replace(/```json\n?|```/g, "").trim();
        
        try {
          const parsed = JSON.parse(cleanedContent);
          aiScore = Math.max(0, Math.min(100, parsed.score || 50));
          aiConfidence = parsed.confidence || "low";
          aiReasons = parsed.reasons || [];
          passScores.analytic = { score: aiScore, confidence: aiConfidence, reasons: aiReasons };
        } catch (e) {
          console.log("Failed to parse analytic response, using fallback");
        }
      }

      // --- AI LIKELIHOOD DETECTION: Second Pass (Holistic) ---
      const holisticResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-pro",
          messages: [
            {
              role: "system",
              content: `You assess text authenticity holistically. Look at the overall feel, voice consistency, natural flow, and unique perspective. Rate likelihood that an AI wrote it. Respond with JSON.`,
            },
            {
              role: "user",
              content: `Rate this text's authenticity (0=definitely human, 100=definitely AI):\n\n${text}\n\nJSON: {"score": <0-100>, "confidence": "<low|medium|high>", "reasons": ["reason1"]}`,
            },
          ],
        }),
      });

      if (holisticResponse.ok) {
        const holisticData = await holisticResponse.json();
        const content = holisticData.choices?.[0]?.message?.content || "{}";
        const cleanedContent = content.replace(/```json\n?|```/g, "").trim();
        
        try {
          const parsed = JSON.parse(cleanedContent);
          const holisticScore = parsed.score || 50;
          passScores.holistic = { score: holisticScore, confidence: parsed.confidence || "low", reasons: parsed.reasons || [] };
          
          // Average the two passes
          aiScore = Math.round((aiScore + holisticScore) / 2);
          aiConfidence = aiScore > 70 ? "high" : aiScore > 40 ? "medium" : "low";
        } catch (e) {
          console.log("Failed to parse holistic response");
        }
      }
    } catch (e) {
      console.log("AI detection failed, using statistical fallback:", e);
      
      // Fallback to statistical analysis
      const stats = analyzeTextStatistics(text);
      aiScore = getStatisticalScore(stats);
      aiReasons = ["Statistical analysis used (AI service unavailable)"];
      passScores.statistical = stats;
    }

    // --- PLAGIARISM DETECTION: Shingle-based similarity ---
    const textShingles = generateShingles(text);
    const shingleSet = new Set(textShingles);
    
    let plagiarismScore = 0;
    let plagiarismMatches: Array<{
      assignmentId: string;
      studentName?: string;
      similarity: number;
      overlap: string;
    }> = [];

    if (textShingles.length > 0 && assignmentId) {
      // Get all submissions with stored shingles
      const { data: submissions } = await supabase
        .from("submission_shingles")
        .select("assignment_id, shingles, assignment:assignments(student_name, text_content)")
        .neq("assignment_id", assignmentId);

      if (submissions && submissions.length > 0) {
        for (const submission of submissions) {
          const submissionShingles = submission.shingles || [];
          const submissionSet = new Set(submissionShingles);
          
          const similarity = jaccardSimilarity(shingleSet, submissionSet);
          
          if (similarity > 15) {
            const overlapSnippet = extractOverlapSnippet(
              text,
              submission.assignment?.text_content || "",
              Array.from(shingleSet).filter((s: string) => submissionSet.has(s))
            );
            
            plagiarismMatches.push({
              assignmentId: submission.assignment_id,
              studentName: submission.assignment?.student_name,
              similarity: Math.round(similarity * 100) / 100,
              overlap: overlapSnippet,
            });
            
            plagiarismScore = Math.max(plagiarismScore, similarity);
          }
        }
      }

      // Sort by similarity and keep top 3
      plagiarismMatches = plagiarismMatches.sort((a, b) => b.similarity - a.similarity).slice(0, 3);
    }

    // Determine verdict
    let verdict = "likely_human";
    if (aiScore > 70) {
      verdict = "highly_likely_ai";
    } else if (aiScore > 55) {
      verdict = "likely_ai";
    } else if (aiScore > 45) {
      verdict = "mixed";
    }

    const result = {
      ai_likelihood: aiScore,
      ai_confidence: aiConfidence,
      ai_reasons: aiReasons,
      ai_verdict: verdict,
      ai_pass_scores: passScores,
      plagiarism_score: Math.round(plagiarismScore * 100) / 100,
      plagiarism_matches: plagiarismMatches,
      originality_checked_at: new Date().toISOString(),
      word_count: wordCount,
    };

    // Store shingles for future plagiarism detection (if assignmentId provided)
    if (assignmentId) {
      const { error: shingleError } = await supabase
        .from("submission_shingles")
        .upsert(
          {
            assignment_id: assignmentId,
            shingles: textShingles,
            created_at: new Date().toISOString(),
          },
          { onConflict: "assignment_id" }
        );

      if (shingleError) {
        console.error("Error storing shingles:", shingleError);
      }
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("check-originality error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
=======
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
>>>>>>> c7fd2cb4e939e175bbd0a322e0c70f7bbb7d01ed
