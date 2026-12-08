import { createClient } from "npm:@supabase/supabase-js@2.93.1";
import { corsHeaders } from "npm:@supabase/supabase-js@2.119.2/cors";
import { handleWorkNotification } from "./handler.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !key) throw new Error("Notification service not configured");
    return await handleWorkNotification(req, {
      serviceClient: createClient(url, key),
      notify: (payload) => fetch(`${url}/functions/v1/create-notification`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
        body: JSON.stringify(payload),
      }),
    });
  } catch {
    return new Response(JSON.stringify({ error: "Notification service failed" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
