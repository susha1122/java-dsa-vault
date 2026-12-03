const rawApiUrl = import.meta.env.VITE_API_URL;

export const API_BASE_URL =
  rawApiUrl && rawApiUrl.trim().length > 0
    ? rawApiUrl.trim().replace(/\/+$/, '')
    : '';

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function parseErrorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: string };
    if (typeof body.error === 'string' && body.error.trim().length > 0) {
      return body.error;
    }
  } catch {
    // Ignore non-JSON error responses
  }
  return `Request failed with status ${response.status}.`;
}
