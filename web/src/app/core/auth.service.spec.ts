import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import type { User } from './models';

const asha = { id: '1', email: 'asha@example.com', username: 'Asha Rao', role: 'member' } as User;

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('treats a 401 from /me as logged out', async () => {
    const pending = auth.ensureLoaded();
    http
      .expectOne('/api/auth/me')
      .flush({ message: 'Please log in first.' }, { status: 401, statusText: 'Unauthorized' });
    expect(await pending).toBeNull();
    expect(auth.isLoggedIn()).toBe(false);
  });

  it('remembers the user after login and only asks /me once', async () => {
    const pending = auth.login('asha@example.com', 'secret-123');
    const req = http.expectOne('/api/auth/login');
    expect(req.request.body).toEqual({ email: 'asha@example.com', password: 'secret-123' });
    req.flush(asha);
    await pending;

    expect(auth.user()?.username).toBe('Asha Rao');
    expect(auth.isAdmin()).toBe(false);
    // Already known, so no second request.
    expect(await auth.ensureLoaded()).toEqual(asha);
  });

  it('clears the user on logout', async () => {
    const login = auth.login('a@b.c', 'x');
    http.expectOne('/api/auth/login').flush({ ...asha, role: 'admin' });
    await login;
    expect(auth.isAdmin()).toBe(true);

    const logout = auth.logout();
    http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
    await logout;
    expect(auth.user()).toBeNull();
  });
});
