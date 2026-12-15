import { Component } from '@angular/core';

@Component({
  selector: 'app-about',
  template: `
    <article class="panel p-4 p-md-5 mx-auto about">
      <h1 class="brand h2 mb-4">What is Alumni Connect?</h1>
      <p>
        Creating an engaged, supportive alumni network is crucial to an institution's success. If communication stops
        once graduates leave, their understanding of the university goes stale.
      </p>
      <p>
        Alumni Connect is a simple place for current students and alumni to share news, advice and experiences, so
        both juniors and seniors benefit.
      </p>
      <p class="mb-0">It started as a college project and was rebuilt in 2026 on a current MEAN stack.</p>
    </article>
  `,
  styles: `.about { max-width: 48rem; }`,
})
export class AboutPage {}
