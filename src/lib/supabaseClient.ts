import { createClient } from '@supabase/supabase-js'

// These variables are pulled from your .env.local file.
// The '!' tells TypeScript that we know these values will exist.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

// This creates a single, reusable instance of the Supabase client.
export const supabase = createClient(supabaseUrl, supabaseAnonKey)