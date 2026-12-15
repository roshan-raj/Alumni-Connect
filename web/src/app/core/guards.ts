import { inject } from '@angular/core';
import { type CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Route guards. These only decide what the browser shows; the API checks the
 * same rules again on every request, so they are a convenience, not security.
 */

/** Members only: everyone else goes to the login page and comes back after. */
export const authGuard: CanActivateFn = async (_route, state) => {
  const user = await inject(AuthService).ensureLoaded();
  return user ? true : inject(Router).createUrlTree(['/login'], { queryParams: { next: state.url } });
};

/** Admins only. */
export const adminGuard: CanActivateFn = async () => {
  const user = await inject(AuthService).ensureLoaded();
  return user?.role === 'admin' ? true : inject(Router).createUrlTree([user ? '/feed' : '/login']);
};

/** Login and register pages: skip them if already logged in. */
export const guestGuard: CanActivateFn = async () => {
  const user = await inject(AuthService).ensureLoaded();
  return user ? inject(Router).createUrlTree(['/feed']) : true;
};
