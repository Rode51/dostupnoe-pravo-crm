import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl) {
  throw new Error("Missing env var SUPABASE_URL");
}

if (!supabaseServiceRoleKey) {
  throw new Error("Missing env var SUPABASE_SERVICE_ROLE_KEY");
}

// SUPABASE_URL в .env.local уже содержит /rest/v1/, а supabase-js добавляет
// этот путь сам — без обрезки запросы уходят на .../rest/v1/rest/v1/... (404).
const supabaseProjectUrl = supabaseUrl.replace(/\/rest\/v1\/?$/, "");

export const supabaseAdmin = createClient(supabaseProjectUrl, supabaseServiceRoleKey);
