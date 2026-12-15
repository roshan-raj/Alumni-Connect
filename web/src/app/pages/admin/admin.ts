import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { errorMessage } from '../../core/errors';
import type { ContactMessage, User } from '../../core/models';

/**
 * Admin view: registered members and contact-form messages. The route guard
 * hides this page from non-admins, and the API refuses the data to them too.
 */
@Component({
  selector: 'app-admin',
  imports: [DatePipe],
  templateUrl: './admin.html',
})
export class AdminPage {
  private readonly api = inject(ApiService);
  protected readonly tab = signal<'members' | 'messages'>('members');
  protected readonly users = signal<User[]>([]);
  protected readonly messages = signal<ContactMessage[]>([]);
  protected readonly error = signal('');

  constructor() {
    void this.load();
  }

  private async load(): Promise<void> {
    try {
      const [users, messages] = await Promise.all([
        firstValueFrom(this.api.adminUsers()),
        firstValueFrom(this.api.adminMessages()),
      ]);
      this.users.set(users);
      this.messages.set(messages);
    } catch (err) {
      this.error.set(errorMessage(err));
    }
  }
}
