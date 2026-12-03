interface AuthShowcaseProps {
  variant: 'login' | 'register';
}

function CircularRing({ percent }: { percent: number }) {
  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percent / 100) * circumference;

  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      <svg className="h-10 w-10 -rotate-90" viewBox="0 0 36 36">
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth="2.8"
        />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke="#44e39b"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[9.5px] font-semibold text-zinc-100">
        {percent}%
      </span>
    </div>
  );
}

export function AuthShowcase({ variant }: AuthShowcaseProps) {
  const isLogin = variant === 'login';

  return (
    <div
      className={`relative flex w-full flex-col justify-between overflow-hidden rounded-[22px] border border-white/[0.06] p-6 ${
        isLogin
          ? 'bg-[radial-gradient(ellipse_at_55%_42%,rgba(20,92,58,0.72)_0%,rgba(10,36,28,0.92)_58%,rgba(9,14,24,1)_100%)]'
          : 'bg-[radial-gradient(ellipse_at_60%_30%,rgba(22,68,66,0.52)_0%,rgba(11,17,28,0.97)_62%,rgba(9,13,22,1)_100%)]'
      }`}
    >
      {/* Top Status Pills (matching reference login screen) */}
      <div className="flex items-center justify-between gap-2">
        {isLogin ? (
          <>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#0e1920]/85 px-3 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-[#44e39b]" />
              <span>
                Daily Mastery:{' '}
                <strong className="font-semibold text-[#44e39b]">94%</strong>
              </span>
            </span>
            <span className="rounded-full border border-[#44e39b]/25 bg-[#113527]/80 px-2.5 py-1 text-[10.5px] font-medium text-[#44e39b]">
              JDK 21 LTS
            </span>
          </>
        ) : (
          <div className="h-6" />
        )}
      </div>

      {/* Center Illustration + Floating Glass Card */}
      <div className="relative my-6 flex flex-1 flex-col items-center justify-center">
        {isLogin ? (
          <svg
            viewBox="0 0 260 210"
            className="h-52 w-full max-w-[260px]"
            aria-hidden="true"
          >
            {/* Dashed cloud aura */}
            <path
              d="M64 132 C46 132, 38 110, 56 96 C52 72, 76 54, 98 62 C110 40, 146 38, 160 60 C184 54, 206 72, 200 96 C218 110, 210 132, 192 132"
              fill="none"
              stroke="rgba(167,243,208,0.28)"
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            {/* Floating left node */}
            <circle cx="48" cy="46" r="14" fill="#1b2633" stroke="rgba(255,255,255,0.08)" />
            <circle cx="48" cy="44" r="5" fill="#e2e8f0" />
            <path d="M44 43 Q48 47 52 43" stroke="#0f172a" strokeWidth="1.3" fill="none" />

            {/* Floating right node */}
            <circle cx="222" cy="108" r="13" fill="#17202b" stroke="rgba(255,255,255,0.08)" />
            <circle cx="222" cy="107" r="4.5" fill="#e2e8f0" />
            <circle cx="220.5" cy="106.5" r="0.8" fill="#0f172a" />
            <circle cx="223.5" cy="106.5" r="0.8" fill="#0f172a" />

            {/* Meditating figure */}
            {/* Raised arms */}
            <path
              d="M100 108 C88 104, 84 86, 94 82 C100 80, 102 92, 108 98"
              fill="#f1f5f9"
            />
            <path
              d="M160 108 C172 104, 176 86, 166 82 C160 80, 158 92, 152 98"
              fill="#f1f5f9"
            />
            {/* Legs */}
            <ellipse cx="130" cy="152" rx="44" ry="13" fill="#f8fafc" />
            {/* Emerald torso */}
            <path
              d="M104 96 C104 86, 156 86, 156 96 L160 144 C160 149, 100 149, 100 144 Z"
              fill="#27c982"
            />
            {/* Heart emblem */}
            <path
              d="M130 124 C130 124, 121 117, 121 112 C121 109, 124 107, 127 108.5 C128.5 109.3, 130 111, 130 111 C130 111, 131.5 109.3, 133 108.5 C136 107, 139 109, 139 112 C139 117, 130 124, 130 124 Z"
              fill="#ffffff"
            />
            {/* Head */}
            <circle cx="130" cy="74" r="13" fill="#f8fafc" />
            <path
              d="M117 73 C118 61, 142 61, 143 73 C138 77, 122 77, 117 73 Z"
              fill="#111827"
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 260 200"
            className="h-48 w-full max-w-[260px]"
            aria-hidden="true"
          >
            {/* Dashed dome */}
            <path
              d="M72 114 C74 68, 186 68, 188 114"
              fill="none"
              stroke="rgba(94,234,212,0.28)"
              strokeWidth="1.3"
              strokeDasharray="3.5 3.5"
            />
            {/* Top sprout */}
            <path d="M130 78 L130 62" stroke="#44e39b" strokeWidth="1.6" />
            <path
              d="M130 67 C124 65, 122 60, 127 59 M130 65 C135 61, 139 60, 136 56"
              stroke="#44e39b"
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
            {/* Floating user nodes */}
            <circle cx="44" cy="36" r="14" fill="#10222b" stroke="rgba(68,227,155,0.28)" />
            <circle cx="44" cy="33" r="4" fill="none" stroke="#44e39b" strokeWidth="1.4" />
            <path d="M38 42 C39 38, 49 38, 50 42" fill="none" stroke="#44e39b" strokeWidth="1.4" />

            <circle cx="222" cy="92" r="13" fill="#10222b" stroke="rgba(68,227,155,0.25)" />
            <circle cx="222" cy="89.5" r="3.5" fill="none" stroke="#44e39b" strokeWidth="1.3" />
            <path d="M217 97 C218 93.5, 226 93.5, 227 97" fill="none" stroke="#44e39b" strokeWidth="1.3" />

            {/* Minimal line-art developer figure */}
            <circle cx="130" cy="88" r="12" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
            <circle cx="126.5" cy="87" r="1" fill="#e2e8f0" />
            <circle cx="133.5" cy="87" r="1" fill="#e2e8f0" />
            <path d="M127 91 Q130 93.5 133 91" stroke="#e2e8f0" strokeWidth="1.2" fill="none" />

            {/* Shoulders & emerald vest */}
            <path
              d="M108 124 L112 104 L148 104 L152 124 Z"
              fill="#196b4d"
              stroke="#44e39b"
              strokeWidth="1"
            />
            <path
              d="M130 118 C130 118, 125 113.5, 125 110.5 C125 108.5, 127 107.5, 128.8 108.5 C129.5 109, 130 110, 130 110 C130 110, 130.5 109, 131.2 108.5 C133 107.5, 135 108.5, 135 110.5 C135 113.5, 130 118, 130 118 Z"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1.3"
            />
            {/* Arms */}
            <path
              d="M112 106 C96 112, 92 106, 96 100 C100 96, 104 102, 108 104"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M148 106 C164 112, 168 106, 164 100 C160 96, 156 102, 152 104"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            {/* Base lotus pose */}
            <ellipse cx="130" cy="134" rx="34" ry="12" fill="none" stroke="#e2e8f0" strokeWidth="1.6" />
          </svg>
        )}

        {/* Overlapping Floating Card */}
        <div className="relative -mt-6 mr-auto ml-1 flex w-60 items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#1a222d]/90 px-4 py-3 shadow-2xl shadow-black/50 backdrop-blur-md">
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold text-zinc-100">
              {isLogin ? 'Arrays & Hashing' : 'Java DSA Vault'}
            </div>
            <div className="text-[11px] text-slate-400">
              {isLogin ? '18 Problems' : '142 Core Problems'}
            </div>
            <span className="mt-2 inline-block rounded-full bg-white/[0.07] px-2.5 py-0.5 text-[10px] font-medium text-slate-300">
              {isLogin ? 'Java DSA' : 'Active'}
            </span>
          </div>

          <CircularRing percent={isLogin ? 84 : 92} />
        </div>
      </div>

      {/* Bottom Carousel Indicator + Headline */}
      <div className="space-y-3 pt-2 text-center">
        <div className="flex items-center justify-center gap-1.5" aria-hidden="true">
          <span
            className={`h-1 rounded-full transition-all ${
              isLogin ? 'w-5 bg-[#44e39b]' : 'w-1.5 bg-white/25'
            }`}
          />
          <span
            className={`h-1 rounded-full transition-all ${
              !isLogin ? 'w-5 bg-[#44e39b]' : 'w-1.5 bg-white/25'
            }`}
          />
          <span className="h-1 w-1.5 rounded-full bg-white/25" />
        </div>

        <p className="mx-auto max-w-[260px] text-[15px] font-semibold leading-snug text-zinc-100">
          Make your work easier and organized with{' '}
          <span className="text-[#44e39b]">Java DSA Vault</span>
        </p>
      </div>
    </div>
  );
}
