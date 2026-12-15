import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { LoginPage } from './login';

describe('LoginPage', () => {
  async function setup(next?: string) {
    TestBed.configureTestingModule({
      imports: [LoginPage],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(LoginPage);
    if (next) fixture.componentRef.setInput('next', next);
    await fixture.whenStable();
    const router = TestBed.inject(Router);
    const navigate = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    return { fixture, navigate, http: TestBed.inject(HttpTestingController) };
  }

  function fillAndSubmit(el: HTMLElement) {
    const email = el.querySelector<HTMLInputElement>('#email')!;
    const password = el.querySelector<HTMLInputElement>('#password')!;
    email.value = 'asha@example.com';
    email.dispatchEvent(new Event('input'));
    password.value = 'secret-123';
    password.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
  }

  it('shows the API error when login fails', async () => {
    const { fixture, http } = await setup();
    fillAndSubmit(fixture.nativeElement);
    http
      .expectOne('/api/auth/login')
      .flush({ message: 'Incorrect email or password.' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('.alert')?.textContent).toContain('Incorrect email or password.');
  });

  it('goes back to the page that needed a login', async () => {
    const { fixture, http, navigate } = await setup('/profile');
    fillAndSubmit(fixture.nativeElement);
    http.expectOne('/api/auth/login').flush({ id: '1', username: 'Asha' });
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith('/profile');
  });

  it('ignores a ?next= that points at another site', async () => {
    const { fixture, http, navigate } = await setup('//evil.example');
    fillAndSubmit(fixture.nativeElement);
    http.expectOne('/api/auth/login').flush({ id: '1', username: 'Asha' });
    await fixture.whenStable();
    expect(navigate).toHaveBeenCalledWith('/feed');
  });
});
