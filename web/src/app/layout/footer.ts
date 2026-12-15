import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="py-3 text-center small text-white-50 bg-dark">
      &copy; {{ year }} Alumni Connect · Built for MITE students and alumni
    </footer>
  `,
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
