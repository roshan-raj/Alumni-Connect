import { DatePipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AuthService } from '../../core/auth.service';

/** The logged-in member's own details. */
@Component({
  selector: 'app-profile',
  imports: [DatePipe],
  template: `
    @if (auth.user(); as user) {
      <div class="card shadow-sm mx-auto profile">
        <div class="card-body p-4">
          <div class="d-flex align-items-center gap-3 mb-4">
            <div class="avatar" aria-hidden="true">{{ initials(user.username) }}</div>
            <div>
              <h1 class="h4 mb-0">{{ user.username }}</h1>
              <div class="text-body-secondary">{{ user.email }}</div>
              <div class="small">Class of {{ user.classOf }}@if (user.role === 'admin') { · Admin }</div>
            </div>
          </div>
          <dl class="row mb-0">
            <dt class="col-sm-4">USN</dt><dd class="col-sm-8">{{ user.usn }}</dd>
            <dt class="col-sm-4">Branch</dt><dd class="col-sm-8">{{ user.branch }}</dd>
            <dt class="col-sm-4">Phone</dt><dd class="col-sm-8">{{ user.phone }}</dd>
            <dt class="col-sm-4">Date of birth</dt><dd class="col-sm-8">{{ user.dob | date: 'longDate' : 'UTC' }}</dd>
            <dt class="col-sm-4">Location</dt><dd class="col-sm-8">{{ user.location }}</dd>
            <dt class="col-sm-4">Member since</dt><dd class="col-sm-8 mb-0">{{ user.createdAt | date: 'mediumDate' }}</dd>
          </dl>
        </div>
      </div>
    }
  `,
  styles: `.profile { max-width: 40rem; }`,
})
export class ProfilePage {
  protected readonly auth = inject(AuthService);

  /** "Asha Rao" -> "AR". Replaces the old placeholder photo from an image host that no longer serves it. */
  protected initials(name: string): string {
    return name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }
}
