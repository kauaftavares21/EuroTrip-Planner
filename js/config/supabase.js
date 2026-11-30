/*
 * Public browser configuration only. Fill these values after creating the
 * Supabase project and applying supabase/schema.sql. Never put a secret key here.
 */
export const SUPABASE_CONFIG = {
  url: '',
  publishableKey: '',
  tripId: '',
};

export const hasSupabaseConfig = () =>
  /^https:\/\/.+\.supabase\.co$/.test(SUPABASE_CONFIG.url)
  && SUPABASE_CONFIG.publishableKey.startsWith('sb_publishable_')
  && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(SUPABASE_CONFIG.tripId);

export const hasAnySupabaseConfig = () =>
  Object.values(SUPABASE_CONFIG).some(value => String(value || '').trim());
