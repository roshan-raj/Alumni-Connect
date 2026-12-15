import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import type { Observable } from 'rxjs';
import type { ContactMessage, Post, Stats, User } from './models';

/** Everything else the site asks the API for. All paths are relative, so the same build works behind any domain. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  posts(): Observable<Post[]> {
    return this.http.get<Post[]>('/api/posts');
  }

  createPost(body: { title: string; content: string; anonymous: boolean }): Observable<Post> {
    return this.http.post<Post>('/api/posts', body);
  }

  sendContact(body: { name: string; phone: string; email: string; message: string }): Observable<{ message: string }> {
    return this.http.post<{ message: string }>('/api/contact', body);
  }

  stats(): Observable<Stats> {
    return this.http.get<Stats>('/api/stats');
  }

  adminUsers(): Observable<User[]> {
    return this.http.get<User[]>('/api/admin/users');
  }

  adminMessages(): Observable<ContactMessage[]> {
    return this.http.get<ContactMessage[]>('/api/admin/messages');
  }
}
