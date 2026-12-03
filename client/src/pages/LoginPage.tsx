import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, AtSign, Eye, EyeOff, Loader2 } from 'lucide-react';
import { ApiError, getGoogleAuthUrl } from '../api/auth';
import { AuthShell } from '../components/Auth/AuthShell';
import { GoogleButton } from '../components/Auth/GoogleButton';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { login, googleEnabled } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const oauthError = searchParams.get('oauth_error');
    if (oauthError) {
      setError(oauthError);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Please enter a valid Email ID.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: normalizedEmail, password });
      navigate('/dashboard', { replace: true });
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to reach the authentication server. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell variant="login">
      {/* Top Pill Badge */}
      <div className="mb-4">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.06] bg-[#1a222d] px-3 py-1 text-[10px] font-semibold tracking-[0.14em] text-slate-300 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#44e39b]" />
          <span>Workspace Access</span>
        </span>
      </div>

      <h1 className="text-[28px] font-bold tracking-tight text-white">
        Welcome back!
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
        Simplify your workflow and boost your productivity with{' '}
        <strong className="font-semibold text-zinc-200">Java DSA Vault</strong>.
        Get started for free.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
        <div className="relative">
          <input
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email ID"
            aria-label="Email ID"
            className="w-full rounded-full border border-white/[0.06] bg-[#242a38] py-3.5 pr-11 pl-5 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
          />
          <AtSign className="pointer-events-none absolute top-1/2 right-4 h-4 w-4 -translate-y-1/2 text-slate-400" />
        </div>

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            className="w-full rounded-full border border-white/[0.06] bg-[#242a38] py-3.5 pr-11 pl-5 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute top-1/2 right-4 -translate-y-1/2 text-slate-400 transition-colors hover:text-zinc-200"
          >
            {showPassword ? (
              <Eye className="h-4 w-4" />
            ) : (
              <EyeOff className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation link placed below password field as specified */}
        <div className="flex justify-end pr-1">
          <span className="text-[12px] text-slate-400">
            New here?{' '}
            <Link
              to="/register"
              className="font-medium text-[#44e39b] transition-colors hover:text-[#6bf0b4]"
            >
              Register
            </Link>
          </span>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-[12.5px] text-rose-300"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-full bg-[#44e39b] px-5 py-3.5 text-[14px] font-semibold text-[#062116] shadow-[0_10px_26px_-8px_rgba(68,227,155,0.45)] transition-all hover:bg-[#3ad38e] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing in...</span>
            </>
          ) : (
            <>
              <span>Login</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[11.5px] text-slate-400">
              or continue with
            </span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <GoogleButton
            label="Continue with Google"
            href={getGoogleAuthUrl()}
            disabled={submitting}
          />
        </>
      )}
    </AuthShell>
  );
}
