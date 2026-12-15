import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import type { RegisterRequest, User } from './models';

/**
 * Who is logged in. The session itself is an HttpOnly cookie set by the API,
 * so the browser code never sees a token; this service just remembers the
 * current user so the navbar and guards can react to it.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  /** `undefined` = not checked yet, `null` = logged out. */
  private readonly _user = signal<User | null | undefined>(undefined);
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  /** Asks the API who we are, once per page load. Guards call this before deciding. */
  async ensureLoaded(): Promise<User | null> {
    if (this._user() !== undefined) return this._user() ?? null;
    try {
      this._user.set(await firstValueFrom(this.http.get<User>('/api/auth/me')));
    } catch (err) {
      if (!(err instanceof HttpErrorResponse && err.status === 401)) console.error(err);
      this._user.set(null);
    }
    return this._user() ?? null;
  }

  async login(email: string, password: string): Promise<User> {
    const user = await firstValueFrom(this.http.post<User>('/api/auth/login', { email, password }));
    this._user.set(user);
    return user;
  }

  async register(body: RegisterRequest): Promise<User> {
    const user = await firstValueFrom(this.http.post<User>('/api/auth/register', body));
    this._user.set(user);
    return user;
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(this.http.post('/api/auth/logout', {}));
    } finally {
      this._user.set(null);
    }
  }
}
