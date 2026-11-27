import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const rawAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

function isValidHttpUrl(value: string): boolean {
  if (!value || value.toLowerCase().includes('placeholder')) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const hasValidConfig =
  isValidHttpUrl(rawUrl) &&
  Boolean(rawAnonKey) &&
  !rawAnonKey.toLowerCase().includes('placeholder');

let client: SupabaseClient | null = null;

if (hasValidConfig) {
  try {
    client = createClient(rawUrl, rawAnonKey);
  } catch {
    client = null;
  }
}

export const supabase: SupabaseClient | null = client;
export const SUPABASE_CONFIGURED = client !== null;
