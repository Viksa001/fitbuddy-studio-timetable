// A sentence for the user, the details for the console (Lecture 10, section 7).
// The API answers errors as { status, error: "message", timestamp }; for 4xx answers its
// message is written for people ("The slot is already taken!"), so it is shown as it is.

interface HttpErrorLike {
  status?: number;
  error?: { error?: unknown } | null;
}

export function describeError(error: unknown): string {
  console.error(error);
  const { status, error: body } = (error ?? {}) as HttpErrorLike;
  if (status === 0) return 'Could not reach the server. Check your connection and try again.';
  if (status !== undefined && status >= 500) return 'The server had a problem. Try again later.';
  if (status !== undefined && status >= 400 && typeof body?.error === 'string') return body.error;
  if (status === 404) return 'Not found.';
  return 'Something went wrong.';
}
