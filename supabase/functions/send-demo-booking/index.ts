import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface BookingPayload {
  name: string;
  email: string;
  institution?: string;
  notes?: string;
  slot_date: string; // YYYY-MM-DD
  slot_time: string; // HH:MM (24h)
}

function isValid(p: any): p is BookingPayload {
  return (
    p &&
    typeof p.name === "string" && p.name.trim().length > 0 && p.name.length < 200 &&
    typeof p.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email) &&
    typeof p.slot_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(p.slot_date) &&
    typeof p.slot_time === "string" && /^\d{2}:\d{2}$/.test(p.slot_time)
  );
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const body = await req.json();
    if (!isValid(body)) {
      return new Response(JSON.stringify({ error: "Invalid booking data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data: existing } = await supabase
      .from("demo_bookings")
      .select("id")
      .eq("slot_date", body.slot_date)
      .eq("slot_time", body.slot_time + ":00")
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ error: "Slot already booked" }), {
        status: 409,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: booking, error } = await supabase
      .from("demo_bookings")
      .insert({
        name: body.name.trim(),
        email: body.email.trim().toLowerCase(),
        institution: body.institution?.trim() || null,
        notes: body.notes?.trim() || null,
        slot_date: body.slot_date,
        slot_time: body.slot_time + ":00",
      })
      .select()
      .single();

    if (error) {
      console.error("Booking insert failed:", error);
      return new Response(JSON.stringify({ error: "Could not save booking" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Best-effort notification to the team — don't block on failure.
    try {
      await supabase.functions.invoke("send-transactional-email", {
        body: {
          to: "hello@rydpen.com",
          subject: `New demo booking — ${body.name} on ${body.slot_date} ${body.slot_time}`,
          html: `
            <h2>New demo booking</h2>
            <p><strong>Name:</strong> ${body.name}</p>
            <p><strong>Email:</strong> ${body.email}</p>
            <p><strong>Institution:</strong> ${body.institution || "—"}</p>
            <p><strong>When:</strong> ${body.slot_date} at ${body.slot_time} EAT</p>
            <p><strong>Notes:</strong> ${body.notes || "—"}</p>
          `,
        },
      });
    } catch (e) {
      console.warn("Notification email failed:", e);
    }

    return new Response(JSON.stringify({ ok: true, booking }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("send-demo-booking error:", e);
    return new Response(JSON.stringify({ error: "Server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});