import { sendEmailVerification, sendPasswordResetEmail, type User } from 'firebase/auth';
import { requireAuth } from '../../lib/firebase';
import { apiFetch, ApiError } from '../../lib/apiClient';

/**
 * Asks the server for SportBridge's own branded email. If the server cannot send email yet (no
 * provider configured, network trouble, too many requests) Firebase sends its standard email instead,
 * so nobody is ever left without a link.
 */
async function branded(path: string, json?: unknown): Promise<boolean> {
  try {
    await apiFetch(path, { method: 'POST', json: json ?? {} });
    return true;
  } catch (err) {
    // A rejected address is a real answer; everything else falls back.
    if (err instanceof ApiError && err.status === 400) throw err;
    return false;
  }
}

/**
 * Firebase refuses the "come back to" link when the site's domain is not on the project's
 * authorised-domains list (a new custom domain, say). The email itself still matters more than the
 * link back, so try again without it rather than leaving the person with no email at all.
 */
async function withReturnLink(send: (url?: string) => Promise<void>, path: string) {
  try {
    await send(`${window.location.origin}${path}`);
  } catch (err) {
    const code = (err as { code?: string }).code ?? '';
    if (code !== 'auth/unauthorized-continue-uri' && code !== 'auth/invalid-continue-uri') throw err;
    await send();
  }
}

export async function sendVerificationEmail(user: User) {
  if (await branded('/account-emails/verification')) return;
  await withReturnLink((url) => sendEmailVerification(user, url ? { url } : null), '/verify-email');
}

export async function sendResetEmail(email: string) {
  if (await branded('/account-emails/password-reset', { email })) return;
  await withReturnLink(
    (url) => sendPasswordResetEmail(requireAuth(), email, url ? { url } : undefined),
    '/sign-in',
  );
}
