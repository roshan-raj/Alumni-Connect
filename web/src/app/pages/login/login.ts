import { Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';

/** Log in with email and password. Admins use this same form; there is no separate admin login any more. */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="card form-card mx-auto shadow">
      <div class="card-body p-4">
        <h1 class="h3 brand text-center mb-1">Hello!</h1>
        <p class="text-center text-body-secondary mb-4">Welcome back to Alumni Connect</p>

        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <div class="form-floating mb-3">
            <input id="email" type="email" class="form-control" formControlName="email" placeholder="you@example.com" autocomplete="email" />
            <label for="email">Email address</label>
          </div>
          <div class="form-floating mb-3">
            <input id="password" type="password" class="form-control" formControlName="password" placeholder="Password" autocomplete="current-password" />
            <label for="password">Password</label>
          </div>

          @if (error()) {
            <div class="alert alert-danger py-2" role="alert">{{ error() }}</div>
          }

          <button class="btn btn-danger w-100" type="submit" [disabled]="busy()">
            {{ busy() ? 'Logging in…' : 'Log in' }}
          </button>
        </form>

        <p class="text-center mt-3 mb-0">No account yet? <a routerLink="/register">Join now</a></p>
      </div>
    </div>
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  /** Where to go after logging in, from `?next=` (set by the auth guard). */
  readonly next = input<string>();

  protected readonly busy = signal(false);
  protected readonly error = signal('');

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.error.set('Please enter your email address and password.');
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      const { email, password } = this.form.getRawValue();
      await this.auth.login(email, password);
      // Only follow local paths, so ?next= can't send people to another site.
      const next = this.next();
      await this.router.navigateByUrl(next?.startsWith('/') && !next.startsWith('//') ? next : '/feed');
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
