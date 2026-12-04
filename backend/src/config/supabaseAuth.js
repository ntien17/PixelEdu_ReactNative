require("dotenv").config();

const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const authKey =
  process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl) {
  throw new Error("Thiếu SUPABASE_URL trong file .env");
}

if (!authKey) {
  throw new Error(
    "Thiếu SUPABASE_ANON_KEY hoặc SUPABASE_PUBLISHABLE_KEY trong file .env",
  );
}

const supabaseAuth = createClient(supabaseUrl, authKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
    detectSessionInUrl: false,
  },
});

module.exports = supabaseAuth;
