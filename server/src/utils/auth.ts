import bcrypt from 'bcryptjs';
import type { CookieOptions, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env, isVercel } from '../config/env.js';

export const AUTH_COOKIE_NAME = 'auth_token';
export const OAUTH_STATE_COOKIE_NAME = 'oauth_state';
const BCRYPT_SALT_ROUNDS = 12;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  nickname: true,
  email: true,
  createdAt: true,
} as const;

export interface SafeUserRecord {
  id: string;
  fullName: string;
  nickname: string;
  email: string;
  createdAt: Date;
}

export interface PublicUser {
  id: string;
  full_name: string;
  nickname: string;
  email: string;
  created_at: string;
}

export function toPublicUser(record: SafeUserRecord): PublicUser {
  return {
    id: record.id,
    full_name: record.fullName,
    nickname: record.nickname,
    email: record.email,
    created_at: record.createdAt.toISOString(),
  };
}

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, BCRYPT_SALT_ROUNDS);
}

export async function verifyPassword(
  plainPassword: string,
  passwordHash: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, passwordHash);
}

export function signAuthToken(userId: string): string {
  return jwt.sign({ sub: userId }, env.JWT_SECRET, {
    expiresIn: '7d',
  });
}

export function verifyAuthToken(token: string): { userId: string } | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (
      typeof decoded === 'object' &&
      decoded !== null &&
      typeof decoded.sub === 'string' &&
      decoded.sub.length > 0
    ) {
      return { userId: decoded.sub };
    }
    return null;
  } catch {
    return null;
  }
}

function baseCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: env.NODE_ENV === 'production' || isVercel,
  };
}

export function setAuthCookie(res: Response, token: string): void {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...baseCookieOptions(),
    maxAge: SEVEN_DAYS_MS,
  });
}

export function clearAuthCookie(res: Response): void {
  res.clearCookie(AUTH_COOKIE_NAME, baseCookieOptions());
}

export function setOAuthStateCookie(res: Response, state: string): void {
  res.cookie(OAUTH_STATE_COOKIE_NAME, state, {
    ...baseCookieOptions(),
    maxAge: 10 * 60 * 1000,
  });
}

export function clearOAuthStateCookie(res: Response): void {
  res.clearCookie(OAUTH_STATE_COOKIE_NAME, baseCookieOptions());
}
