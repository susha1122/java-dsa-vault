import type {
  AuthResponse,
  AuthUser,
  LoginPayload,
  RegisterPayload,
} from '../types/auth';
import { API_BASE_URL, ApiError, parseErrorMessage } from './client';

export { ApiError };

export interface AuthConfig {
  googleEnabled: boolean;
}

export async function fetchAuthConfig(): Promise<AuthConfig> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/config`, {
      method: 'GET',
      credentials: 'include',
    });
    if (!response.ok) {
      return { googleEnabled: false };
    }
    return (await response.json()) as AuthConfig;
  } catch {
    return { googleEnabled: false };
  }
}

export async function fetchCurrentUser(): Promise<AuthUser | null> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: 'GET',
    credentials: 'include',
  });

  if (response.status === 401) {
    return null;
  }

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as AuthResponse;
  return data.user;
}

export async function loginUser(payload: LoginPayload): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as AuthResponse;
  return data.user;
}

export async function registerUser(
  payload: RegisterPayload
): Promise<AuthUser> {
  const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as AuthResponse;
  return data.user;
}

export async function logoutUser(): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }
}

export function getGoogleAuthUrl(): string {
  return `${API_BASE_URL}/api/auth/google`;
}
