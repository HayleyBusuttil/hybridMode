import { createClient } from "@supabase/supabase-js";

// Read the Supabase settings from .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;

const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Check that the environment variables exist
if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase URL or publishable key.");
}

// Create a reusable Supabase client
export const supabase = createClient(supabaseUrl, supabaseKey);
