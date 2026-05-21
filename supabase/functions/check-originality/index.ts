import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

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

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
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
