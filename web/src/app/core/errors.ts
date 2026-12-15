import { HttpErrorResponse } from '@angular/common/http';

/**
 * Turns an API error into one line a person can read. The API answers with
 * `{ message, errors? }`; field errors are joined after the main message.
 */
export function errorMessage(err: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!(err instanceof HttpErrorResponse)) return fallback;
  if (err.status === 0) return 'Could not reach the server. Is the API running?';
  const body = err.error as { message?: string; errors?: Record<string, string[]> } | null;
  if (body?.errors) {
    const details = Object.entries(body.errors).map(([field, msgs]) => `${field}: ${msgs.join(', ')}`);
    return `${body.message ?? fallback} (${details.join('; ')})`;
  }
  return body?.message ?? fallback;
}
