import type { ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { AuthShowcase } from './AuthShowcase';

interface AuthShellProps {
  variant: 'login' | 'register';
  children: ReactNode;
}

export function AuthShell({ variant, children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-screen w-full flex-col justify-between overflow-x-hidden bg-[#070d16] px-4 py-6 text-zinc-100 sm:px-6 sm:py-8">
      {/* Subtle ambient background glows matching reference dark navy canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_75%_15%,rgba(14,72,56,0.22),transparent_50%),radial-gradient(ellipse_at_15%_85%,rgba(16,42,76,0.22),transparent_55%)]"
      />

      <div aria-hidden="true" className="h-2 shrink-0" />

      <main className="relative z-10 mx-auto w-full max-w-[920px]">
        <div className="grid grid-cols-1 gap-3 rounded-[28px] border border-white/[0.06] bg-[#121722]/95 p-3 shadow-[0_32px_90px_-18px_rgba(0,0,0,0.88)] md:grid-cols-12">
          <section className="flex flex-col justify-center px-5 py-6 sm:px-9 sm:py-8 md:col-span-6">
            {children}
          </section>

          <aside className="hidden md:col-span-6 md:flex">
            <AuthShowcase variant={variant} />
          </aside>
        </div>
      </main>

      <footer className="relative z-10 mt-6 flex flex-wrap items-center justify-center gap-2.5 text-[11px] text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Lock className="h-3 w-3 text-[#44e39b]" />
          <span>256-bit Encrypted Session</span>
        </span>
        <span aria-hidden="true" className="text-slate-600">
          &bull;
        </span>
        <span>HttpOnly Cookie Auth</span>
        <span aria-hidden="true" className="text-slate-600">
          &bull;
        </span>
        <span>PostgreSQL Backed</span>
      </footer>
    </div>
  );
}
