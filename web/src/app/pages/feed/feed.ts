import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import { errorMessage } from '../../core/errors';
import type { Post } from '../../core/models';

/** The shared feed: write a post (as yourself or anonymously) and read everyone else's. */
@Component({
  selector: 'app-feed',
  imports: [ReactiveFormsModule, DatePipe],
  templateUrl: './feed.html',
})
export class FeedPage {
  private readonly api = inject(ApiService);
  protected readonly auth = inject(AuthService);

  protected readonly posts = signal<Post[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly busy = signal(false);
  protected readonly formMessage = signal<{ ok: boolean; text: string } | null>(null);
  /** The sidebar shows the four newest titles. */
  protected readonly latest = computed(() => this.posts().slice(0, 4));

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(140)]],
    content: ['', [Validators.required, Validators.maxLength(5000)]],
    anonymous: [false],
  });

  constructor() {
    void this.refresh();
  }

  protected async refresh(): Promise<void> {
    this.loading.set(true);
    this.loadError.set('');
    try {
      this.posts.set(await firstValueFrom(this.api.posts()));
    } catch (err) {
      this.loadError.set(errorMessage(err, 'Could not load the feed.'));
    } finally {
      this.loading.set(false);
    }
  }

  protected async submit(): Promise<void> {
    if (this.form.invalid) {
      this.formMessage.set({ ok: false, text: 'Please add a title and some text.' });
      return;
    }
    this.busy.set(true);
    this.formMessage.set(null);
    try {
      const post = await firstValueFrom(this.api.createPost(this.form.getRawValue()));
      this.posts.update((list) => [post, ...list]);
      this.form.reset();
      this.formMessage.set({ ok: true, text: 'Posted!' });
    } catch (err) {
      this.formMessage.set({ ok: false, text: errorMessage(err) });
    } finally {
      this.busy.set(false);
    }
  }
}
