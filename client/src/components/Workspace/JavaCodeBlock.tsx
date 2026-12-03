import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { tokenizeJavaLine, type JavaTokenKind } from '../../utils/javaHighlighter';

interface JavaCodeBlockProps {
  filename: string;
  code: string;
}

const TOKEN_CLASS: Record<JavaTokenKind, string> = {
  keyword: 'text-amber-300',
  type: 'text-emerald-400',
  constant: 'text-sky-300',
  string: 'text-lime-300',
  number: 'text-orange-300',
  annotation: 'text-yellow-300',
  comment: 'text-zinc-500 italic',
  plain: 'text-zinc-200',
};

export function JavaCodeBlock({ filename, code }: JavaCodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API fallback
      const textarea = document.createElement('textarea');
      textarea.value = code;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e11] shadow-lg shadow-black/30">
      <div className="flex items-center justify-between border-b border-white/[0.06] bg-[#16161a] px-4 py-2.5">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ef4444]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#10b981]/70" />
          </div>
          <span className="font-mono text-[12px] text-zinc-400">{filename}</span>
        </div>

        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy Java snippet"
          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11.5px] font-medium text-zinc-300 transition-colors hover:border-white/[0.14] hover:bg-white/[0.08] hover:text-white"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-zinc-400" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="overflow-x-auto px-4 py-4">
        <pre className="font-mono text-[13px] leading-[1.65]">
          <code>
            {lines.map((line, lineIdx) => {
              const tokens = tokenizeJavaLine(line);
              return (
                <div key={lineIdx} className="min-h-[1.65em] whitespace-pre">
                  {tokens.length === 0
                    ? ' '
                    : tokens.map((token, tokIdx) => (
                        <span key={tokIdx} className={TOKEN_CLASS[token.kind]}>
                          {token.text}
                        </span>
                      ))}
                </div>
              );
            })}
          </code>
        </pre>
      </div>
    </div>
  );
}
