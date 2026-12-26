// Environment variables (SvelteKit 3: declared here, imported from $app/env/private)
// Values come from .env.local in development and from the Vercel project settings in production.
import { defineEnvVars } from '@sveltejs/kit/env';

/** @param {string} name */
const optional = (name) => (/** @type {string | undefined} */ value) => {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  if (!trimmed.startsWith('http') && name.endsWith('_URL')) {
    throw new Error(`${name} must be a full https:// URL`);
  }
  return trimmed;
};

export const variables = defineEnvVars({
  PUBLIC_SUPABASE_URL: {
    description: 'Supabase project URL, e.g. https://xxxx.supabase.co (safe to share)',
    schema: optional('PUBLIC_SUPABASE_URL')
  },
  SUPABASE_SECRET_KEY: {
    description:
      'Supabase secret key (sb_secret_...). Server only: full database access. Never commit or paste it anywhere public.',
    schema: optional('SUPABASE_SECRET_KEY')
  }
});
