import { beforeEach, describe, expect, it, vi } from 'vitest';

const sendPasswordResetEmail = vi.fn();
const sendEmailVerification = vi.fn();
const apiFetch = vi.fn();
vi.mock('firebase/auth', () => ({ sendPasswordResetEmail, sendEmailVerification }));
vi.mock('../lib/firebase', () => ({ requireAuth: () => ({}) }));
vi.mock('../lib/apiClient', async () => {
  class ApiError extends Error {
    constructor(public status: number) {
      super('x');
    }
  }
  return { apiFetch, ApiError };
});

const { sendResetEmail, sendVerificationEmail } = await import('../features/auth/accountEmails');
const { ApiError } = await import('../lib/apiClient');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('account emails', () => {
  it('uses the branded server email when it is available', async () => {
    apiFetch.mockResolvedValue({ sent: true });
    await sendResetEmail('a@b.co');
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });

  it('falls back to Firebase when the server cannot send email yet', async () => {
    apiFetch.mockRejectedValue(new (ApiError as never as new (s: number) => Error)(503));
    await sendResetEmail('a@b.co');
    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(1);
    expect(sendPasswordResetEmail.mock.calls[0]![2]).toEqual({ url: `${window.location.origin}/sign-in` });
  });

  it('still sends the email when Firebase does not allow the site domain as a return link', async () => {
    apiFetch.mockRejectedValue(new (ApiError as never as new (s: number) => Error)(503));
    sendPasswordResetEmail
      .mockRejectedValueOnce({ code: 'auth/unauthorized-continue-uri' })
      .mockResolvedValueOnce(undefined);
    await sendResetEmail('a@b.co');
    expect(sendPasswordResetEmail).toHaveBeenCalledTimes(2);
    expect(sendPasswordResetEmail.mock.calls[1]![2]).toBeUndefined();

    sendEmailVerification
      .mockRejectedValueOnce({ code: 'auth/unauthorized-continue-uri' })
      .mockResolvedValueOnce(undefined);
    await sendVerificationEmail({} as never);
    expect(sendEmailVerification.mock.calls[1]![1]).toBeNull();
  });

  it('passes a rejected address straight back to the form', async () => {
    apiFetch.mockRejectedValue(new (ApiError as never as new (s: number) => Error)(400));
    await expect(sendResetEmail('bad')).rejects.toBeTruthy();
    expect(sendPasswordResetEmail).not.toHaveBeenCalled();
  });
});
