interface ApiErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  fieldErrors: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors: Record<string, string> = {},
  ) {
    super(message);

    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {

  const headers = new Headers(options.headers);

  headers.set('Accept', 'application/json');

  if (typeof options.body === 'string') {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(`/api${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {

    let errorBody: Partial<ApiErrorResponse> = {};

    try {
      errorBody = await response.json();
    } catch {
      // The server did not return a JSON error body.
    }

    throw new ApiError(
      errorBody.message ??
        `Request failed with status ${response.status}`,
      response.status,
      errorBody.fieldErrors ?? {},
    );
  }

  return (await response.json()) as T;
}