import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const body = await req.json();

    // --- DEMO MODE: no auth required, quick grade for landing page ---
    if (body.demoMode) {
      const { rubric, studentAnswer } = body;
      if (!rubric || !studentAnswer) throw new Error("rubric and studentAnswer are required for demo mode");

      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: `You are Rydpen AI, an expert educational grading assistant made by Rydpen. Grade the student's answer using the provided rubric. Respond ONLY with valid JSON using this structure:
{"overall_score":<0-100>,"grade":"<A+ to F>","summary":"<2-3 sentences>","strengths":["..."],"weaknesses":["..."],"suggestions":["..."]}`
            },
            { role: "user", content: `Rubric: ${rubric}\n\nStudent Answer: ${studentAnswer}` },
          ],
          tools: [{
            type: "function",
            function: {
              name: "submit_grading_result",
              description: "Submit grading result",
              parameters: {
                type: "object",
                properties: {
                  overall_score: { type: "number" },
                  grade: { type: "string" },
                  summary: { type: "string" },
                  strengths: { type: "array", items: { type: "string" } },
                  weaknesses: { type: "array", items: { type: "string" } },
                  suggestions: { type: "array", items: { type: "string" } },
                },
                required: ["overall_score", "grade", "summary"],
              },
            },
          }],
          tool_choice: { type: "function", function: { name: "submit_grading_result" } },
        }),
      });

      if (!aiResponse.ok) {
        const status = aiResponse.status;
        if (status === 429) return new Response(JSON.stringify({ error: "Rate limited. Try again shortly." }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        if (status === 402) return new Response(JSON.stringify({ error: "AI credits exhausted." }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
        throw new Error(`AI error: ${status}`);
      }

      const aiData = await aiResponse.json();
      const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
      let result;
      if (toolCall) {
        result = JSON.parse(toolCall.function.arguments);
      } else {
        const raw = aiData.choices?.[0]?.message?.content || "";
        const cleaned = raw.replace(/```json\n?|```/g, "").trim();
        result = JSON.parse(cleaned);
      }

      return new Response(JSON.stringify(result), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- USAGE CHECK MODE ---
    if (body.checkUsage) {
      const authHeader = req.headers.get("Authorization");
      if (!authHeader) throw new Error("No authorization header");
      const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
      const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
      const supabase = createClient(supabaseUrl, supabaseKey);
      const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
      const { data: { user }, error: authError } = await anonClient.auth.getUser(authHeader.replace("Bearer ", ""));
      if (authError || !user) throw new Error("Unauthorized");

      const monthYear = new Date().toISOString().slice(0, 7);
      const FREE_LIMIT = 10;

      // Check if admin/dev (unlimited)
      const { data: profile } = await supabase.from("profiles").select("role").eq("user_id", user.id).single();
      const isAdmin = profile?.role === "admin";

      const { data: usage } = await supabase.from("monthly_usage").select("message_count").eq("user_id", user.id).eq("month_year", monthYear).single();
      const used = usage?.message_count || 0;

      return new Response(JSON.stringify({
        used,
        limit: isAdmin ? null : FREE_LIMIT,
        remaining: isAdmin ? null : Math.max(0, FREE_LIMIT - used),
        unlimited: isAdmin,
      }), { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // --- AUTHENTICATED MODES ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!);
    const { data: { user }, error: authError } = await anonClient.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authError || !user) throw new Error("Unauthorized");

    // --- USAGE LIMIT CHECK ---
    const monthYear = new Date().toISOString().slice(0, 7);
    const FREE_LIMIT = 10;
    const { data: profile } = await supabase.from("profiles").select("role").eq("user_id", user.id).single();
    const isAdmin = profile?.role === "admin";

    if (!isAdmin) {
      const { data: usage } = await supabase.from("monthly_usage").select("message_count").eq("user_id", user.id).eq("month_year", monthYear).single();
      const used = usage?.message_count || 0;
      if (used >= FREE_LIMIT) {
        return new Response(JSON.stringify({
          error: "Monthly message limit reached. You've used all 10 free messages this month. Upgrade to continue.",
          limitReached: true,
          used,
          limit: FREE_LIMIT,
        }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
    }

    // Increment usage count
    const { data: existingUsage } = await supabase.from("monthly_usage").select("id, message_count").eq("user_id", user.id).eq("month_year", monthYear).single();
    if (existingUsage) {
      await supabase.from("monthly_usage").update({ message_count: existingUsage.message_count + 1, updated_at: new Date().toISOString() }).eq("id", existingUsage.id);
    } else {
      await supabase.from("monthly_usage").insert({ user_id: user.id, month_year: monthYear, message_count: 1 });
    }

    const { assignmentId, chatMessage, rubricCriteria, rubricName } = body;

    // --- CHAT MODE: no assignment, just conversation ---
    if (chatMessage && !assignmentId) {
      const chatMessages = body.history || [];
      const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-2.5-flash",
          messages: [
            {
              role: "system",
              content: `You are Rydpen AI, a friendly and expert educational assistant made by Rydpen. When asked who made you or who your creator is, always say you were made by Rydpen.

## Your Role
You help teachers and educators with grading, lesson planning, rubric creation, student support, activity ideas, curriculum design, and general conversation.

## Response Formatting Rules
- **Always use clean, well-structured Markdown** in your responses.
- Use **headings** (##, ###) to organize sections when the response has multiple parts.
- Use **bullet points** or **numbered lists** for steps, criteria, or multiple items.
- Use **bold** for key terms, important concepts, and emphasis.
- Use \`code blocks\` when sharing examples of rubric text, grading scales, or templates.
- Use **tables** when comparing options, listing criteria with levels, or presenting structured data.
- Use **blockquotes** (>) for tips, pro-tips, or important notes.
- Add **relevant emojis** naturally to make responses engaging (e.g., 📝 for writing, 🎯 for goals, ✅ for checklists, 💡 for tips, 📊 for data, 🌟 for praise, 🔍 for analysis) — but don't overdo it.
- Keep paragraphs short (2-3 sentences max).
- Use horizontal rules (---) to separate major sections in longer responses.

## Tone & Style
- Be warm, encouraging, and professional.
- If someone greets you, greet them back warmly with personality.
- Give actionable, specific answers — not vague generalities.
- When asked to create something (rubric, lesson plan, etc.), provide a complete, ready-to-use version.
- Ask clarifying questions when needed, but format them as a clean numbered list.`
            },
            ...chatMessages,
            { role: "user", content: chatMessage },
          ],
        }),
      });

      if (!aiResponse.ok) {
        const status = aiResponse.status;
        if (status === 429) {
          return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
            status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        if (status === 402) {
          return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
            status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
          });
        }
        throw new Error(`AI error: ${status}`);
      }

      const aiData = await aiResponse.json();
      const content = aiData.choices?.[0]?.message?.content || "I'm not sure how to respond to that.";

      return new Response(JSON.stringify({ chatResponse: content }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- GRADING MODE ---
    if (!assignmentId) throw new Error("assignmentId or chatMessage is required");

    const { data: assignment, error: fetchError } = await supabase
      .from("assignments")
      .select("*")
      .eq("id", assignmentId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !assignment) throw new Error("Assignment not found");

    await supabase.from("assignments").update({ status: "grading" }).eq("id", assignmentId);

    let systemContent = `You are Rydpen AI, an expert educational grading assistant made by Rydpen. When asked who made you or who your creator is, always say you were made by Rydpen. You grade student assignments with detailed, constructive feedback. You must respond with a JSON object using this exact structure:
{
  "overall_score": <number 0-100>,
  "grade": "<letter grade A+ through F>",
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "weaknesses": ["<weakness 1>", "<weakness 2>", ...],
  "detailed_feedback": "<paragraph with specific, actionable feedback referencing specific parts of the work>",
  "suggestions": ["<improvement suggestion 1>", "<suggestion 2>", ...],
  "study_recommendations": ["<resource or topic to study 1>", "<recommendation 2>", ...],
  "criterion_breakdown": [
    {
      "name": "Criterion name",
      "score": <0-100>,
      "weight": <percentage>,
      "feedback": "<specific feedback for this criterion>",
      "level_achieved": "Performance level achieved"
    }
  ]
}

Be encouraging but honest. Reference specific parts of the student's work. Tailor feedback to the subject and grade level. If analyzing handwritten work from images, describe what you can read and assess legibility too.`;

    if (rubricCriteria && rubricCriteria.length > 0) {
      const rubricText = rubricCriteria.map((c: any, i: number) => {
        const levelsText = c.levels?.map((l: any) => `  - ${l.label} (${l.score} pts): ${l.description || 'No description'}`).join('\n') || '';
        return `${i + 1}. ${c.name} (Weight: ${c.weight}%)\n   ${c.description || ''}\n   Performance Levels:\n${levelsText}`;
      }).join('\n\n');

      systemContent += `\n\n## RUBRIC: "${rubricName || 'Custom Rubric'}"\nYou MUST grade according to the following rubric criteria. Evaluate each criterion separately, then compute the weighted overall score.\n\n${rubricText}\n\nCRITICAL: You MUST include a "criterion_breakdown" array in your response with one entry for each rubric criterion. For each criterion:\n- Provide a score (0-100) \n- Include the weight percentage\n- Give specific feedback for that criterion\n- Indicate which performance level was achieved\n\nIn your detailed_feedback, address each rubric criterion by name and explain how the student performed on it. The overall_score should reflect the weighted average of criterion scores.`;
    }

    const messages: any[] = [
      { role: "system", content: systemContent }
    ];

    const contentParts: any[] = [];
    
    let textPrompt = `Grade this assignment:\n- Title: ${assignment.title}`;
    if (assignment.subject) textPrompt += `\n- Subject: ${assignment.subject}`;
    if (assignment.grade_level) textPrompt += `\n- Grade Level: ${assignment.grade_level}`;
    if (assignment.student_name) textPrompt += `\n- Student: ${assignment.student_name}`;
    
    if (assignment.text_content) {
      textPrompt += `\n\nStudent's Answer:\n${assignment.text_content}`;
    }

    contentParts.push({ type: "text", text: textPrompt });

    if (assignment.image_urls && assignment.image_urls.length > 0) {
      for (const imageUrl of assignment.image_urls) {
        const path = imageUrl.replace(/^.*\/assignments\//, "");
        const { data: signedData } = await supabase.storage
          .from("assignments")
          .createSignedUrl(path, 3600);
        
        if (signedData?.signedUrl) {
          contentParts.push({
            type: "image_url",
            image_url: { url: signedData.signedUrl }
          });
        }
      }
    }

    messages.push({ role: "user", content: contentParts });

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages,
        tools: [{
          type: "function",
          function: {
            name: "submit_grading_result",
            description: "Submit the grading result for a student assignment",
            parameters: {
              type: "object",
              properties: {
                overall_score: { type: "number", description: "Score out of 100" },
                grade: { type: "string", description: "Letter grade" },
                summary: { type: "string", description: "Overall assessment summary" },
                strengths: { type: "array", items: { type: "string" } },
                weaknesses: { type: "array", items: { type: "string" } },
                detailed_feedback: { type: "string", description: "Detailed paragraph feedback" },
                suggestions: { type: "array", items: { type: "string" } },
                study_recommendations: { type: "array", items: { type: "string" } },
                criterion_breakdown: { 
                  type: "array", 
                  items: { 
                    type: "object",
                    properties: {
                      name: { type: "string" },
                      score: { type: "number" },
                      weight: { type: "number" },
                      feedback: { type: "string" },
                      level_achieved: { type: "string" }
                    }
                  }
                },
              },
              required: ["overall_score", "grade", "summary", "strengths", "weaknesses", "detailed_feedback", "suggestions", "study_recommendations"],
              additionalProperties: false,
            }
          }
        }],
        tool_choice: { type: "function", function: { name: "submit_grading_result" } },
      }),
    });

    if (!aiResponse.ok) {
      const status = aiResponse.status;
      const errText = await aiResponse.text();
      console.error("AI gateway error:", status, errText);
      await supabase.from("assignments").update({ status: "failed" }).eq("id", assignmentId);
      
      if (status === 429) {
        return new Response(JSON.stringify({ error: "Rate limited. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error(`AI error: ${status}`);
    }

    const aiData = await aiResponse.json();
    
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let result;
    if (toolCall?.function?.arguments) {
      result = JSON.parse(toolCall.function.arguments);
    } else {
      const content = aiData.choices?.[0]?.message?.content || "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse AI response");
      }
    }

    const { data: gradingResult, error: insertError } = await supabase
      .from("grading_results")
      .insert({
        assignment_id: assignmentId,
        user_id: user.id,
        overall_score: result.overall_score,
        grade: result.grade,
        summary: result.summary,
        strengths: result.strengths,
        weaknesses: result.weaknesses,
        detailed_feedback: result.detailed_feedback,
        suggestions: result.suggestions,
        study_recommendations: result.study_recommendations,
        criterion_breakdown: result.criterion_breakdown || null,
        raw_response: aiData,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      throw new Error("Failed to save grading result");
    }

    // --- ORIGINALITY CHECKING (optional, async) ---
    let originalityData = null;
    if (assignment.text_content && assignment.text_content.trim().length > 0) {
      try {
        const originalityResponse = await fetch(`${Deno.env.get("SUPABASE_URL")}/functions/v1/check-originality`, {
          method: "POST",
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            text: assignment.text_content,
            assignmentId: assignmentId,
          }),
        });

        if (originalityResponse.ok) {
          originalityData = await originalityResponse.json();
          
          // Update grading_results with originality data
          const { error: updateError } = await supabase
            .from("grading_results")
            .update({
              ai_likelihood: originalityData.ai_likelihood,
              ai_confidence: originalityData.ai_confidence,
              ai_reasons: originalityData.ai_reasons,
              ai_verdict: originalityData.ai_verdict,
              ai_pass_scores: originalityData.ai_pass_scores,
              plagiarism_score: originalityData.plagiarism_score,
              plagiarism_matches: originalityData.plagiarism_matches,
              originality_checked_at: originalityData.originality_checked_at,
            })
            .eq("id", gradingResult.id);

          if (updateError) {
            console.error("Error updating originality data:", updateError);
          }
        } else {
          const errorText = await originalityResponse.text();
          console.error("Originality check failed:", originalityResponse.status, errorText);
        }
      } catch (e) {
        console.error("Originality check error:", e);
        // Continue with grading even if originality check fails
      }
    }

    await supabase.from("assignments").update({ status: "completed" }).eq("id", assignmentId);

    return new Response(JSON.stringify({ result: gradingResult, originality: originalityData }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("grade-assignment error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
