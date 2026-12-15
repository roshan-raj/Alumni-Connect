import { Component, inject, signal } from '@angular/core';
import {
  type AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  type ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';

/** Form-level check that both password boxes match. */
function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('confirmPassword')?.value ? null : { mismatch: true };
}

const thisYear = new Date().getFullYear();

/** Sign-up form for students and alumni. On success the API logs the new member in straight away. */
@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
})
export class RegisterPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly busy = signal(false);
  protected readonly error = signal('');
  protected readonly maxYear = thisYear + 6;

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      username: ['', [Validators.required, Validators.maxLength(80)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
      usn: ['', Validators.required],
      phone: ['', [Validators.required, Validators.pattern(/^\+?[0-9 ()-]{7,20}$/)]],
      dob: ['', Validators.required],
      branch: ['', Validators.required],
      location: ['', Validators.required],
      classOf: [thisYear, [Validators.required, Validators.min(1950), Validators.max(thisYear + 6)]],
    },
    { validators: passwordsMatch },
  );

  /** True when a field was touched and is invalid, to show its red outline. */
  protected invalid(name: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set(
        this.form.hasError('mismatch') ? 'The two passwords are different.' : 'Please fill in the highlighted fields.',
      );
      return;
    }
    this.busy.set(true);
    this.error.set('');
    try {
      const { confirmPassword: _, ...body } = this.form.getRawValue();
      await this.auth.register(body);
      await this.router.navigate(['/feed']);
    } catch (err) {
      this.error.set(errorMessage(err));
    } finally {
      this.busy.set(false);
    }
  }
}
