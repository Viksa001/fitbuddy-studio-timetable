import { HttpErrorResponse } from '@angular/common/http';
import { describeError } from './errors';

describe('describeError', () => {
  beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => undefined));

  it('shows the API message for a refused request', () => {
    const error = new HttpErrorResponse({ status: 409, error: { status: 409, error: 'The slot is already taken!' } });
    expect(describeError(error)).toBe('The slot is already taken!');
  });

  it('explains a request that never reached the server', () => {
    expect(describeError(new HttpErrorResponse({ status: 0 }))).toContain('Could not reach the server');
  });

  it('does not show server internals for a 500', () => {
    const error = new HttpErrorResponse({ status: 500, error: { error: 'Unexpected server error' } });
    expect(describeError(error)).toBe('The server had a problem. Try again later.');
  });

  it('logs the details for developers', () => {
    describeError(new Error('boom'));
    expect(console.error).toHaveBeenCalled();
  });
});
