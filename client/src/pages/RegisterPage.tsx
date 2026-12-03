import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';
import { ApiError, getGoogleAuthUrl } from '../api/auth';
import { AuthShell } from '../components/Auth/AuthShell';
import { GoogleButton } from '../components/Auth/GoogleButton';
import { useAuth } from '../context/AuthContext';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function computeStrengthScore(password: string): number {
  if (password.length === 0) return 0;
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password) || /[^A-Za-z0-9]/.test(password)) score += 1;
  return score;
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { register, googleEnabled } = useAuth();

  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const strength = useMemo(() => computeStrengthScore(password), [password]);
  const meetsMinLength = password.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedNickname = nickname.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      setError('Full Name must be at least 2 characters.');
      return;
    }
    if (trimmedNickname.length < 2) {
      setError('Nickname must be at least 2 characters.');
      return;
    }
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError('Please enter a valid Email ID.');
      return;
    }
    if (!meetsMinLength) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        fullName: trimmedName,
        nickname: trimmedNickname,
        email: normalizedEmail,
        password,
      });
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
    <AuthShell variant="register">
      <h1 className="text-[28px] font-bold tracking-tight text-white">
        Create an account
      </h1>
      <p className="mt-2 text-[13px] leading-relaxed text-slate-400">
        Join <span className="font-medium text-[#44e39b]">Java DSA Vault</span>{' '}
        to organize your workflow and track algorithm mastery.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3">
        <input
          type="text"
          name="fullName"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full Name"
          aria-label="Full Name"
          className="w-full rounded-full border border-white/[0.06] bg-[#1c2230] px-5 py-3 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
        />

        <input
          type="text"
          name="nickname"
          autoComplete="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          placeholder="Nickname"
          aria-label="Nickname"
          className="w-full rounded-full border border-white/[0.06] bg-[#1c2230] px-5 py-3 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
        />

        <input
          type="email"
          name="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email ID"
          aria-label="Email ID"
          className="w-full rounded-full border border-white/[0.06] bg-[#1c2230] px-5 py-3 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
        />

        <div className="relative">
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            aria-label="Password"
            className="w-full rounded-full border border-white/[0.06] bg-[#1c2230] py-3 pr-11 pl-5 text-[13.5px] text-white placeholder:text-slate-400/80 transition-colors focus:border-[#44e39b]/60 focus:outline-none focus:ring-2 focus:ring-[#44e39b]/15"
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

        {/* Password Strength Helper Row matching reference */}
        <div className="flex items-center justify-between px-1 pt-0.5">
          <span
            className={`inline-flex items-center gap-1.5 text-[11.5px] ${
              meetsMinLength ? 'text-[#44e39b]' : 'text-slate-400'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Must be at least 8 characters</span>
          </span>

          <div className="flex items-center gap-1" aria-hidden="true">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`h-1 w-3.5 rounded-full transition-colors ${
                  strength >= step ? 'bg-[#44e39b]' : 'bg-white/15'
                }`}
              />
            ))}
          </div>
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
          className="mt-1 flex w-full items-center justify-center gap-2 rounded-full bg-[#44e39b] px-5 py-3.5 text-[14px] font-semibold text-[#062116] shadow-[0_10px_26px_-8px_rgba(68,227,155,0.45)] transition-all hover:bg-[#3ad38e] disabled:cursor-not-allowed disabled:opacity-65"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Creating Account...</span>
            </>
          ) : (
            <span>Create Account</span>
          )}
        </button>
      </form>

      {googleEnabled && (
        <>
          <div className="my-4 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/[0.08]" />
            <span className="text-[11.5px] text-slate-400">
              or sign up with
            </span>
            <div className="h-px flex-1 bg-white/[0.08]" />
          </div>

          <GoogleButton
            label="Sign up with Google"
            href={getGoogleAuthUrl()}
            disabled={submitting}
          />
        </>
      )}

      <p className="mt-5 text-center text-[12.5px] text-slate-400">
        Already have an account?{' '}
        <Link
          to="/login"
          className="font-medium text-[#44e39b] transition-colors hover:text-[#6bf0b4]"
        >
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
