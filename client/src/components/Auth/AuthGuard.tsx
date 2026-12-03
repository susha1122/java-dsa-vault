import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function SessionLoader() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#070d16] text-zinc-300">
      <div className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#121722] px-5 py-2.5 text-[13px] shadow-xl">
        <span className="h-2 w-2 animate-pulse rounded-full bg-[#44e39b]" />
        <span>Verifying encrypted session...</span>
      </div>
    </div>
  );
}

export function AuthGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return <SessionLoader />;
  }

  if (status !== 'authenticated') {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

export function GuestOnlyGuard({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return <SessionLoader />;
  }

  if (status === 'authenticated') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
