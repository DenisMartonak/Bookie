import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import type { User } from 'firebase/auth';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

import { FIREBASE_AUTH } from '../core/firebase.client';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly firebaseAuth = inject(FIREBASE_AUTH);
  private readonly userState = signal<User | null>(null);
  private readonly readyState = signal(false);

  readonly user = this.userState.asReadonly();
  readonly ready = this.readyState.asReadonly();
  readonly userId = computed(() => this.user()?.uid ?? null);

  constructor() {
    const unsubscribe = onAuthStateChanged(this.firebaseAuth, (user) => {
      this.userState.set(user);
      this.readyState.set(true);
    });
    inject(DestroyRef).onDestroy(unsubscribe);
  }

  async register(email: string, password: string): Promise<void> {
    await createUserWithEmailAndPassword(this.firebaseAuth, email.trim(), password);
  }

  async login(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.firebaseAuth, email.trim(), password);
  }

  async logout(): Promise<void> {
    await signOut(this.firebaseAuth);
  }
}
