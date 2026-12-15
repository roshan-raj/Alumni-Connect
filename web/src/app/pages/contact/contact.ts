import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { errorMessage } from '../../core/errors';

/** Public contact form. Messages are stored in MongoDB and shown to admins on the Admin page. */
@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule],
  template: `
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="card shadow-sm">
          <div class="card-body p-4">
            <h1 class="h3 mb-3">Let's talk</h1>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="mb-3">
                <label class="form-label" for="name">Name</label>
                <input id="name" class="form-control" formControlName="name" autocomplete="name" />
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label" for="email">Email</label>
                  <input id="email" type="email" class="form-control" formControlName="email" autocomplete="email" />
                </div>
                <div class="col-md-6">
                  <label class="form-label" for="phone">Phone <span class="text-body-secondary">(optional)</span></label>
                  <input id="phone" type="tel" class="form-control" formControlName="phone" autocomplete="tel" />
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="message">How can we help?</label>
                <textarea id="message" class="form-control" formControlName="message" rows="5"></textarea>
              </div>
              @if (result(); as r) {
                <div class="alert py-2" [class.alert-success]="r.ok" [class.alert-danger]="!r.ok" role="status">{{ r.text }}</div>
              }
              <button class="btn btn-danger" type="submit" [disabled]="busy()">Send</button>
            </form>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="panel p-4">
          <h2 class="h6 text-uppercase text-white-50">Where to find us</h2>
          <address class="mb-0">
            MITE College<br />
            Badaga Mijar, Moodabidri 574225<br />
            <a class="link-light" href="mailto:mite.ac@gmail.com">mite.ac&#64;gmail.com</a>
          </address>
        </div>
      </div>
    </div>
  `,
})
export class ContactPage {
  private readonly api = inject(ApiService);
  protected readonly busy = signal(false);
  protected readonly result = signal<{ ok: boolean; text: string } | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    message: ['', Validators.required],
  });

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.result.set({ ok: false, text: 'Please add your name, a valid email and a message.' });
      return;
    }
    this.busy.set(true);
    try {
      const res = await firstValueFrom(this.api.sendContact(this.form.getRawValue()));
      this.result.set({ ok: true, text: res.message });
      this.form.reset();
    } catch (err) {
      this.result.set({ ok: false, text: errorMessage(err) });
    } finally {
      this.busy.set(false);
    }
  }
}
