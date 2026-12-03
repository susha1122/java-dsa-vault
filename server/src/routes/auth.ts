import crypto from 'node:crypto';
import { Prisma } from '../generated/prisma/index.js';
import {
  Router,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { z } from 'zod';
import { env, isGoogleOAuthConfigured, isVercel } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import {
  requireAuth,
  type AuthenticatedRequest,
} from '../middleware/requireAuth.js';
import {
  OAUTH_STATE_COOKIE_NAME,
  SAFE_USER_SELECT,
  clearAuthCookie,
  clearOAuthStateCookie,
  hashPassword,
  setAuthCookie,
  setOAuthStateCookie,
  signAuthToken,
  toPublicUser,
  verifyPassword,
} from '../utils/auth.js';

const router = Router();

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(80, 'Full name must be 80 characters or fewer.'),
  nickname: z
    .string()
    .trim()
    .min(2, 'Nickname must be at least 2 characters.')
    .max(40, 'Nickname must be 40 characters or fewer.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters long.')
    .max(128, 'Password must be 128 characters or fewer.'),
});

const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email('Please enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
});

function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<void>
) {
  return (req: Request, res: Response, next: NextFunction): void => {
    void fn(req, res, next).catch(next);
  };
}

function resolveClientUrl(req: Request): string {
  if (env.CLIENT_URL) {
    return env.CLIENT_URL;
  }
  const host = req.get('x-forwarded-host') || req.get('host');
  if (host) {
    const proto = req.get('x-forwarded-proto') || req.protocol || 'https';
    return `${proto}://${host}`;
  }
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  }
  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }
  return 'http://localhost:5173';
}

function resolveGoogleRedirectUri(req: Request): string {
  if (env.GOOGLE_REDIRECT_URI) {
    return env.GOOGLE_REDIRECT_URI;
  }
  if (isVercel) {
    return `${resolveClientUrl(req)}/api/auth/google/callback`;
  }
  return `http://localhost:${env.PORT}/api/auth/google/callback`;
}

function redirectWithOAuthError(
  req: Request,
  res: Response,
  message: string
): void {
  const url = new URL('/login', resolveClientUrl(req));
  url.searchParams.set('oauth_error', message);
  res.redirect(302, url.toString());
}

function timingSafeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message ?? 'Invalid registration payload.',
      });
      return;
    }

    const { fullName, nickname, email, password } = parsed.data;

    const existing = await prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });

    if (existing) {
      res
        .status(409)
        .json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await hashPassword(password);

    try {
      const user = await prisma.user.create({
        data: {
          fullName,
          nickname,
          email,
          passwordHash,
        },
        select: SAFE_USER_SELECT,
      });

      const token = signAuthToken(user.id);
      setAuthCookie(res, token);

      res.status(201).json({ user: toPublicUser(user) });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        res
          .status(409)
          .json({ error: 'An account with this email already exists.' });
        return;
      }
      throw error;
    }
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      res.status(400).json({
        error: firstIssue?.message ?? 'Invalid login credentials.',
      });
      return;
    }

    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        ...SAFE_USER_SELECT,
        passwordHash: true,
      },
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    if (!user.passwordHash) {
      res.status(401).json({
        error: 'This account uses Google Sign-In. Please continue with Google.',
      });
      return;
    }

    const passwordValid = await verifyPassword(password, user.passwordHash);
    if (!passwordValid) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    res.status(200).json({
      user: toPublicUser({
        id: user.id,
        fullName: user.fullName,
        nickname: user.nickname,
        email: user.email,
        createdAt: user.createdAt,
      }),
    });
  })
);

router.post('/logout', (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({ ok: true });
});

router.get('/config', (_req, res) => {
  res.status(200).json({ googleEnabled: isGoogleOAuthConfigured });
});

router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => {
  res.status(200).json({ user: req.authUser });
});

router.get('/google', (req, res) => {
  if (!isGoogleOAuthConfigured) {
    redirectWithOAuthError(
      req,
      res,
      'Google OAuth is not configured yet.'
    );
    return;
  }

  const state = crypto.randomBytes(24).toString('hex');
  setOAuthStateCookie(res, state);

  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID);
  authUrl.searchParams.set('redirect_uri', resolveGoogleRedirectUri(req));
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  res.redirect(302, authUrl.toString());
});

interface GoogleTokenResponse {
  access_token?: string;
  error?: string;
}

interface GoogleUserInfoResponse {
  sub?: string;
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
}

router.get(
  '/google/callback',
  asyncHandler(async (req, res) => {
    const queryError =
      typeof req.query.error === 'string' ? req.query.error : null;
    if (queryError) {
      clearOAuthStateCookie(res);
      redirectWithOAuthError(req, res, 'Google sign-in was cancelled or denied.');
      return;
    }

    if (!isGoogleOAuthConfigured) {
      clearOAuthStateCookie(res);
      redirectWithOAuthError(req, res, 'Google OAuth is not configured on the server.');
      return;
    }

    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const cookieState =
      (req.cookies?.[OAUTH_STATE_COOKIE_NAME] as string | undefined) ?? '';

    clearOAuthStateCookie(res);

    if (!code || !state || !cookieState || !timingSafeMatch(state, cookieState)) {
      redirectWithOAuthError(
        req,
        res,
        'Invalid Google OAuth state. Please try signing in again.'
      );
      return;
    }

    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: env.GOOGLE_CLIENT_ID,
        client_secret: env.GOOGLE_CLIENT_SECRET,
        redirect_uri: resolveGoogleRedirectUri(req),
        grant_type: 'authorization_code',
      }),
    });

    if (!tokenRes.ok) {
      redirectWithOAuthError(req, res, 'Failed to exchange Google authorization code.');
      return;
    }

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;
    if (!tokenData.access_token) {
      redirectWithOAuthError(req, res, 'Google did not return an access token.');
      return;
    }

    const profileRes = await fetch(
      'https://www.googleapis.com/oauth2/v3/userinfo',
      {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      }
    );

    if (!profileRes.ok) {
      redirectWithOAuthError(req, res, 'Failed to fetch verified Google profile.');
      return;
    }

    const profile = (await profileRes.json()) as GoogleUserInfoResponse;
    if (!profile.sub || !profile.email || profile.email_verified !== true) {
      redirectWithOAuthError(
        req,
        res,
        'Google account must have a verified email address.'
      );
      return;
    }

    const normalizedEmail = profile.email.trim().toLowerCase();
    const fallbackName = normalizedEmail.split('@')[0] || 'Developer';
    const fullName = profile.name?.trim() || fallbackName;
    const nickname =
      profile.given_name?.trim() ||
      fullName.split(/\s+/)[0] ||
      fallbackName;

    let user = await prisma.user.findFirst({
      where: {
        OR: [{ googleId: profile.sub }, { email: normalizedEmail }],
      },
      select: {
        ...SAFE_USER_SELECT,
        googleId: true,
      },
    });

    if (user && !user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId: profile.sub },
        select: {
          ...SAFE_USER_SELECT,
          googleId: true,
        },
      });
    } else if (!user) {
      const created = await prisma.user.create({
        data: {
          fullName,
          nickname,
          email: normalizedEmail,
          googleId: profile.sub,
          passwordHash: null,
        },
        select: {
          ...SAFE_USER_SELECT,
          googleId: true,
        },
      });
      user = created;
    }

    const token = signAuthToken(user.id);
    setAuthCookie(res, token);

    const dashboardUrl = new URL('/dashboard', resolveClientUrl(req));
    res.redirect(302, dashboardUrl.toString());
  })
);

export default router;
