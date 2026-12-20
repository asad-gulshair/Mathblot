/* Supabase client. Stays null until the keys are set in .env,
   so the game works fully offline without a database. */
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
// The publishable key (sb_publishable_...) is safe in the browser. The older 'anon' key also works.
const anonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

// Browser tests can provide a stand-in client so sign-in can be tested without a network.
const testClient = typeof window !== 'undefined' ? window.__SUPABASE_TEST_CLIENT : null;

export const supabase = testClient || (url && anonKey
  ? createClient(url, anonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } })
  : null);

export const hasCloud = () => supabase !== null;
