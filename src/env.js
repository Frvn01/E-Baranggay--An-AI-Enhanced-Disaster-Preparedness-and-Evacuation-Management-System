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
  PUBLIC_SUPABASE_PUBLISHABLE_KEY: {
    description: 'Supabase publishable key (sb_publishable_...). Used only to check staff passwords with Supabase Auth.',
    schema: optional('PUBLIC_SUPABASE_PUBLISHABLE_KEY')
  },
  SUPABASE_SECRET_KEY: {
    description:
      'Supabase secret key (sb_secret_...). Server only: full database access. Never commit or paste it anywhere public.',
    schema: optional('SUPABASE_SECRET_KEY')
  },
  GEMINI_API_KEY: {
    description: 'Optional Google Gemini API key for AI-written risk summaries. Without it, the weighted criteria are used alone.',
    schema: optional('GEMINI_API_KEY')
  },
  AUTH_SECRET: {
    description:
      'Random value of 32+ characters that signs staff session cookies. Required in production. Generate with: node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"',
    schema: (value) => {
      const trimmed = value?.trim();
      if (!trimmed) return undefined;
      if (trimmed.length < 32) throw new Error('AUTH_SECRET must be at least 32 characters long');
      return trimmed;
    }
  }
});
