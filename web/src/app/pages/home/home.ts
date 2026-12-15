import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

/** Landing page. The counters now come from the database instead of being typed into the HTML. */
@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <section class="panel text-center p-5 mb-4">
      <img src="images/mite.png" alt="MITE logo" width="96" height="96" class="mb-3" />
      <h1 class="display-6 brand mb-3">Start with a dream, finish with a future</h1>
      <p class="lead mb-4">A place for students and alumni of MITE to keep in touch and share what they've learned.</p>
      @if (auth.isLoggedIn()) {
        <a class="btn btn-danger btn-lg" routerLink="/feed">Go to the feed</a>
      } @else {
        <a class="btn btn-danger btn-lg me-2" routerLink="/register">Get started</a>
        <a class="btn btn-outline-light btn-lg" routerLink="/login">Log in</a>
      }
    </section>

    @if (stats(); as s) {
      <section class="row g-3 text-center">
        <div class="col-6">
          <div class="panel p-4">
            <div class="display-5">{{ s.members }}</div>
            <div class="text-white-50">Members</div>
          </div>
        </div>
        <div class="col-6">
          <div class="panel p-4">
            <div class="display-5">{{ s.posts }}</div>
            <div class="text-white-50">Posts shared</div>
          </div>
        </div>
      </section>
    }
  `,
})
export class HomePage {
  protected readonly auth = inject(AuthService);
  // If the API is down the counters are simply hidden.
  protected readonly stats = toSignal(
    inject(ApiService)
      .stats()
      .pipe(catchError(() => of(null))),
  );
}
