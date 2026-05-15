import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.100.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function genCode() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const part = (n: number) => Array.from({ length: n }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
  return `RYDP-${part(4)}-${part(4)}`;
}

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
    const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
    const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const auth = req.headers.get("Authorization") || "";
    const token = auth.replace(/^Bearer\s+/i, "");
    if (!token) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const userClient = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: `Bearer ${token}` } } });
    const { data: u } = await userClient.auth.getUser();
    if (!u?.user) return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const userId = u.user.id;

    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || "").trim().toLowerCase();
    const schoolId = String(body?.schoolId || "").trim();
    if (!email || !email.includes("@")) return new Response(JSON.stringify({ error: "Valid email required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    if (!schoolId) return new Response(JSON.stringify({ error: "schoolId required" }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const admin = createClient(SUPABASE_URL, SERVICE);

    // Verify caller is school admin and owns the school
    const { data: prof } = await admin.from("profiles").select("is_school_admin, display_name").eq("user_id", userId).maybeSingle();
    if (!prof?.is_school_admin) return new Response(JSON.stringify({ error: "Not a school admin" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });
    const { data: school } = await admin.from("schools").select("id, name, created_by").eq("id", schoolId).maybeSingle();
    if (!school || school.created_by !== userId) return new Response(JSON.stringify({ error: "School not found or not yours" }), { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } });

    // Generate unique code
    let code = genCode();
    for (let i = 0; i < 5; i++) {
      const { data: dup } = await admin.from("school_activation_codes").select("id").eq("code", code).maybeSingle();
      if (!dup) break;
      code = genCode();
    }
    const expiresAt = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString();
    const { error: insErr } = await admin.from("school_activation_codes").insert({
      school_id: schoolId, code, email, created_by: userId, expires_at: expiresAt, status: "active",
    });
    if (insErr) throw insErr;

    // Send email via existing transactional infrastructure
    const siteOrigin = req.headers.get("origin") || "https://rydpen-app.lovable.app";
    const emailRes = await fetch(`${SUPABASE_URL}/functions/v1/send-transactional-email`, {
      method: "POST",
      headers: { Authorization: `Bearer ${SERVICE}`, "Content-Type": "application/json", apikey: SERVICE },
      body: JSON.stringify({
        templateName: "activation-code",
        recipientEmail: email,
        templateData: {
          schoolName: school.name,
          inviterName: prof.display_name || null,
          code,
          expiresAt,
          signupUrl: `${siteOrigin}/auth`,
        },
      }),
    });
    if (!emailRes.ok) {
      const txt = await emailRes.text();
      console.warn("activation email enqueue failed:", txt);
    }

    return new Response(JSON.stringify({ ok: true, code, expiresAt }), {
      status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-activation-code error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});