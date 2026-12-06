import { describe, expect, it } from 'vitest';

import { authErrorMessage } from './auth-errors';

describe('authErrorMessage', () => {
  it('translates Firebase error codes into readable messages', () => {
    expect(authErrorMessage('auth/invalid-credential')).toBe('Wrong email or password.');
    expect(authErrorMessage('auth/email-already-in-use')).toBe(
      'An account with this email already exists.',
    );
    expect(authErrorMessage('auth/network-request-failed')).toBe(
      'No connection. Try again when online.',
    );
    expect(authErrorMessage('auth/something-new')).toBe('Something went wrong. Please try again.');
  });
});
