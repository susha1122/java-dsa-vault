interface GoogleButtonProps {
  label: string;
  href: string;
  disabled?: boolean;
}

export function GoogleButton({ label, href, disabled }: GoogleButtonProps) {
  return (
    <a
      href={disabled ? undefined : href}
      aria-disabled={disabled}
      onClick={(e) => {
        if (disabled) e.preventDefault();
      }}
      className={`flex w-full items-center justify-center gap-2.5 rounded-full border border-white/[0.08] bg-[#1c2331] px-5 py-3 text-[13.5px] font-medium text-zinc-100 transition-colors hover:border-white/[0.15] hover:bg-[#232b3c] ${
        disabled ? 'pointer-events-none opacity-60' : ''
      }`}
    >
      <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="#EA4335"
          d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 6.8 2.5 2.5 6.8 2.5 12S6.8 21.5 12 21.5c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.3H12z"
        />
        <path
          fill="#34A853"
          d="M3.6 7.4l3.2 2.3C7.7 7.7 9.7 6 12 6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.4 14.6 2.5 12 2.5 8.3 2.5 5.1 4.6 3.6 7.4z"
        />
        <path
          fill="#FBBC05"
          d="M12 21.5c2.6 0 4.8-.9 6.4-2.4l-3-2.5c-.8.6-1.9 1-3.4 1-3.8 0-5.1-2.5-5.4-3.8l-3.2 2.5c1.5 3.1 4.8 5.2 8.6 5.2z"
        />
        <path
          fill="#4285F4"
          d="M21.1 14.2c0-.5-.1-.9-.1-1.3H12v3.9h5.4c-.3 1.3-1 2.4-2 3.1l3 2.5c1.8-1.6 2.7-4.1 2.7-8.2z"
        />
      </svg>
      <span>{label}</span>
    </a>
  );
}
