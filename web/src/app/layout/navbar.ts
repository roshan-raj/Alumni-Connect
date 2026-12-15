import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../core/auth.service';

/**
 * Top navigation. The links change with the login state, and the mobile menu
 * opens and closes with a signal, so Bootstrap's jQuery plugins aren't needed.
 */
@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg bg-body-tertiary shadow-sm sticky-top">
      <div class="container">
        <a class="navbar-brand brand" routerLink="/">Alumni Connect</a>
        <button
          class="navbar-toggler"
          type="button"
          aria-controls="main-nav"
          [attr.aria-expanded]="open()"
          aria-label="Toggle navigation"
          (click)="open.set(!open())"
        >
          <span class="navbar-toggler-icon"></span>
        </button>

        <div id="main-nav" class="collapse navbar-collapse" [class.show]="open()" (click)="open.set(false)">
          <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
            @if (auth.isLoggedIn()) {
              <li class="nav-item"><a class="nav-link" routerLink="/feed" routerLinkActive="active">Feed</a></li>
            }
            @if (auth.isAdmin()) {
              <li class="nav-item"><a class="nav-link" routerLink="/admin" routerLinkActive="active">Admin</a></li>
            }
            <li class="nav-item"><a class="nav-link" routerLink="/contact" routerLinkActive="active">Contact us</a></li>
            <li class="nav-item"><a class="nav-link" routerLink="/about" routerLinkActive="active">About</a></li>
            @if (auth.user(); as user) {
              <li class="nav-item">
                <a class="nav-link" routerLink="/profile" routerLinkActive="active">{{ user.username }}</a>
              </li>
              <li class="nav-item">
                <button type="button" class="btn btn-outline-danger btn-sm" (click)="logout()">Log out</button>
              </li>
            } @else {
              <li class="nav-item"><a class="nav-link" routerLink="/login" routerLinkActive="active">Log in</a></li>
              <li class="nav-item"><a class="btn btn-danger btn-sm" routerLink="/register">Join</a></li>
            }
          </ul>
        </div>
      </div>
    </nav>
  `,
})
export class Navbar {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly open = signal(false);

  constructor() {
    // Find out once whether a session cookie is already there (e.g. after a refresh).
    void this.auth.ensureLoaded();
  }

  protected async logout(): Promise<void> {
    await this.auth.logout();
    await this.router.navigate(['/login']);
  }
}
