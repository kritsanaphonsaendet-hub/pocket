const SUPABASE_URL = "https://mrjtyheewouoerxblhki.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_e5-nKmtQcKyQ8BHOfTmX6g_eN9MSoyC";

const supabaseReady = window.supabase &&
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_ANON_KEY.includes("ใส่_");

const db = supabaseReady
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;