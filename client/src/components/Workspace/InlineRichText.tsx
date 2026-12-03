import { Fragment } from 'react';

interface InlineRichTextProps {
  text: string;
  className?: string;
}

export function InlineRichText({ text, className }: InlineRichTextProps) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={index}
              className="mx-0.5 rounded border border-white/[0.08] bg-white/[0.06] px-1.5 py-0.5 font-mono text-[0.86em] text-sky-300"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong key={index} className="font-semibold text-zinc-100">
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </span>
  );
}
