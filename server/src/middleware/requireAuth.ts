import type { NextFunction, Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import {
  AUTH_COOKIE_NAME,
  SAFE_USER_SELECT,
  clearAuthCookie,
  toPublicUser,
  verifyAuthToken,
  type PublicUser,
} from '../utils/auth.js';

export interface AuthenticatedRequest extends Request {
  authUser?: PublicUser;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const verified = verifyAuthToken(token);
  if (!verified) {
    clearAuthCookie(res);
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: verified.userId },
      select: SAFE_USER_SELECT,
    });

    if (!user) {
      clearAuthCookie(res);
      res.status(401).json({ error: 'Session user no longer exists.' });
      return;
    }

    req.authUser = toPublicUser(user);
    next();
  } catch (error) {
    next(error);
  }
}
