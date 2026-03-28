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

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify user
    const anonClient = createClient(supabaseUrl, Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!);
    const { data: { user }, error: authError } = await anonClient.auth.getUser(authHeader.replace("Bearer ", ""));
    if (authError || !user) throw new Error("Unauthorized");

    const { assignmentId } = await req.json();
    if (!assignmentId) throw new Error("assignmentId is required");


    // Fetch assignment
    const { data: assignment, error: fetchError } = await supabase
      .from("assignments")
      .select("*")
      .eq("id", assignmentId)
      .eq("user_id", user.id)
      .single();

    if (fetchError || !assignment) throw new Error("Assignment not found");

    // Update status to grading
    await supabase.from("assignments").update({ status: "grading" }).eq("id", assignmentId);

    // Build messages for AI
    const messages: any[] = [
      {
        role: "system",
        content: `You are Rydpen AI, an expert educational grading assistant made by Rydpen. When asked who made you or who your creator is, always say you were made by Rydpen. You grade student assignments with detailed, constructive feedback. You must respond with a JSON object using this exact structure:
{
  "overall_score": <number 0-100>,
  "grade": "<letter grade A+ through F>",
  "summary": "<2-3 sentence overall assessment>",
  "strengths": ["<strength 1>", "<strength 2>", ...],
  "weaknesses": ["<weakness 1>", "<weakness 2>", ...],
  "detailed_feedback": "<paragraph with specific, actionable feedback referencing specific parts of the work>",
  "suggestions": ["<improvement suggestion 1>", "<suggestion 2>", ...],
  "study_recommendations": ["<resource or topic to study 1>", "<recommendation 2>", ...]
}

Be encouraging but honest. Reference specific parts of the student's work. Tailor feedback to the subject and grade level. If analyzing handwritten work from images, describe what you can read and assess legibility too.`
      }
    ];

    // Build user message content
    const contentParts: any[] = [];
    
    let textPrompt = `Grade this assignment:\n- Title: ${assignment.title}`;
    if (assignment.subject) textPrompt += `\n- Subject: ${assignment.subject}`;
    if (assignment.grade_level) textPrompt += `\n- Grade Level: ${assignment.grade_level}`;
    if (assignment.student_name) textPrompt += `\n- Student: ${assignment.student_name}`;
    
    if (assignment.text_content) {
      textPrompt += `\n\nStudent's Answer:\n${assignment.text_content}`;
    }

    contentParts.push({ type: "text", text: textPrompt });

    // Add images if present
    if (assignment.image_urls && assignment.image_urls.length > 0) {
      for (const imageUrl of assignment.image_urls) {
        // Generate signed URL for private bucket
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

    // Call Lovable AI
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
    
    // Extract tool call result
    const toolCall = aiData.choices?.[0]?.message?.tool_calls?.[0];
    let result;
    if (toolCall?.function?.arguments) {
      result = JSON.parse(toolCall.function.arguments);
    } else {
      // Fallback: try parsing content as JSON
      const content = aiData.choices?.[0]?.message?.content || "";
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        result = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse AI response");
      }
    }

    // Save grading result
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
        raw_response: aiData,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      throw new Error("Failed to save grading result");
    }

    // Update assignment status
    await supabase.from("assignments").update({ status: "completed" }).eq("id", assignmentId);

    return new Response(JSON.stringify({ result: gradingResult }), {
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
