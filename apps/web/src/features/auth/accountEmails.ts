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

export async function sendVerificationEmail(user: User) {
  if (await branded('/account-emails/verification')) return;
  await sendEmailVerification(user, { url: `${window.location.origin}/verify-email` });
}

export async function sendResetEmail(email: string) {
  if (await branded('/account-emails/password-reset', { email })) return;
  await sendPasswordResetEmail(requireAuth(), email, { url: `${window.location.origin}/sign-in` });
}
