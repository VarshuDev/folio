import { getSupabaseBrowserClient } from './browser';

/**
 * Resolves authenticated request headers for client-side API calls.
 * - Uses Supabase access token when signed in.
 * - Falls back to test/dev session storage identity strictly in non-production environments.
 */
export async function getClientAuthHeaders(explicitUserId?: string | null): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowserClient();
  if (supabase) {
    try {
      const sessionData = await supabase.auth.getSession();
      const token = sessionData.data.session?.access_token;
      if (token) {
        return { Authorization: `Bearer ${token}` };
      }
    } catch {
      // Fall through to non-production fallback if available
    }
  }

  if (process.env.NODE_ENV !== 'production') {
    const devId =
      explicitUserId ||
      (typeof window !== 'undefined' ? window.sessionStorage.getItem('folio_dev_user') : null);
    if (devId && devId.trim()) {
      return {
        Authorization: `Bearer test-${devId.trim()}`,
        'x-folio-test-user-id': devId.trim(),
      };
    }
  }

  return {};
}
