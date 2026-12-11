import { createClient } from '@supabase/supabase-js'
import { supabaseUrl as safeSupabaseUrl } from '@/lib/test-env'

// Browser-safe client (insert-only via RLS) — created lazily to avoid build-time errors
export function getSupabaseClient() {
  const supabaseUrl = safeSupabaseUrl()
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  return createClient(supabaseUrl, supabaseAnonKey)
}

// Server-only client (full access — never expose to browser)
export function createServerClient() {
  const supabaseUrl = safeSupabaseUrl()
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false },
  })
}
