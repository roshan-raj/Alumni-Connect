import { HttpErrorResponse } from '@angular/common/http';
import { errorMessage } from './errors';

describe('errorMessage', () => {
  it('uses the message from the API', () => {
    const err = new HttpErrorResponse({
      status: 409,
      error: { message: 'An account with this email already exists.' },
    });
    expect(errorMessage(err)).toBe('An account with this email already exists.');
  });

  it('lists field errors', () => {
    const err = new HttpErrorResponse({
      status: 400,
      error: { message: 'Please check the highlighted fields.', errors: { email: ['Invalid email address'] } },
    });
    expect(errorMessage(err)).toBe('Please check the highlighted fields. (email: Invalid email address)');
  });

  it('says when the server cannot be reached', () => {
    expect(errorMessage(new HttpErrorResponse({ status: 0 }))).toMatch(/Could not reach the server/);
  });
});
