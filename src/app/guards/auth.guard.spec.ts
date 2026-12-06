import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { Router, UrlTree, provideRouter } from '@angular/router';
import type { Observable } from 'rxjs';
import { firstValueFrom, isObservable } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { AuthService } from '../services/auth.service';

import { authGuard, loginGuard } from './auth.guard';

describe('auth guards', () => {
  const ready = signal(false);
  const userId = signal<string | null>(null);
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  beforeEach(() => {
    ready.set(false);
    userId.set(null);
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: AuthService, useValue: { ready, userId } }],
    });
  });

  async function run(guard: typeof authGuard): Promise<boolean | UrlTree> {
    const result = TestBed.runInInjectionContext(() => guard(route, state));
    return isObservable(result)
      ? firstValueFrom(result as Observable<boolean | UrlTree>)
      : (result as boolean | UrlTree);
  }

  function urlOf(result: boolean | UrlTree): string {
    return result instanceof UrlTree ? TestBed.inject(Router).serializeUrl(result) : String(result);
  }

  describe('authGuard', () => {
    it('sends a logged-out user to /login', async () => {
      ready.set(true);
      expect(urlOf(await run(authGuard))).toBe('/login');
    });
  });

  describe('loginGuard', () => {
    it('sends a logged-in user to the library', async () => {
      ready.set(true);
      userId.set('abc');
      expect(urlOf(await run(loginGuard))).toBe('/tabs/library');
    });
  });
});
