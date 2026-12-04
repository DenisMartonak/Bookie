import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import type { CanActivateFn, UrlTree } from '@angular/router';
import { Router } from '@angular/router';
import type { Observable } from 'rxjs';
import { filter, map, take } from 'rxjs';

import { AuthService } from '../services/auth.service';

function loggedIn(): Observable<boolean> {
  const auth = inject(AuthService);
  return toObservable(auth.ready).pipe(
    filter((ready) => ready),
    take(1),
    map(() => auth.userId() !== null),
  );
}

export const authGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const router = inject(Router);
  return loggedIn().pipe(map((isIn) => (isIn ? true : router.parseUrl('/login'))));
};

export const loginGuard: CanActivateFn = (): Observable<boolean | UrlTree> => {
  const router = inject(Router);
  return loggedIn().pipe(map((isIn) => (isIn ? router.parseUrl('/tabs/library') : true)));
};
