import { TestBed } from '@angular/core/testing';
import type { User } from 'firebase/auth';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { AuthService } from './auth.service';
import { FIREBASE_AUTH } from '../core/firebase.client';

vi.mock('firebase/auth', () => ({
  onAuthStateChanged: vi.fn(),
  initializeAuth: vi.fn(),
  indexedDBLocalPersistence: {},
  browserLocalPersistence: {},
  createUserWithEmailAndPassword: vi.fn(async () => ({})),
  signInWithEmailAndPassword: vi.fn(async () => ({})),
  signOut: vi.fn(async () => undefined),
}));

describe('AuthService', () => {
  const fakeAuth = { name: 'fake-auth' };
  let auth: AuthService;
  let emitUser: (user: User | null) => void;

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(onAuthStateChanged).mockImplementation((_auth, callback) => {
      emitUser = callback as (user: User | null) => void;
      return () => undefined;
    });
    TestBed.configureTestingModule({ providers: [{ provide: FIREBASE_AUTH, useValue: fakeAuth }] });
    auth = TestBed.inject(AuthService);
  });

  it('is ready once Firebase restores the session', () => {
    expect(auth.ready()).toBe(false);

    emitUser({ uid: 'abc', email: 'reader@example.com' } as User);

    expect(auth.ready()).toBe(true);
    expect(auth.userId()).toBe('abc');
  });

  it('logs in with a trimmed email and logs out', async () => {
    await auth.login('  reader@example.com ', 'secret1');
    await auth.logout();

    expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
      fakeAuth,
      'reader@example.com',
      'secret1',
    );
    expect(signOut).toHaveBeenCalledWith(fakeAuth);
  });
});
