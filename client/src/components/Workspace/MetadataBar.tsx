import type { PriorityLevel, TopicMetadata, TopicStatus } from '../../types/dsa';

interface MetadataBarProps {
  metadata: TopicMetadata;
  onChange: (next: TopicMetadata) => void;
}

const STATUS_OPTIONS: TopicStatus[] = [
  'Mastered',
  'In Progress',
  'Review Due',
  'Not Started',
];

const PRIORITY_OPTIONS: PriorityLevel[] = [
  'P0 · High Frequency',
  'P1 · Core Pattern',
  'P2 · Niche',
];

const STATUS_STYLE: Record<TopicStatus, { dot: string; text: string }> = {
  Mastered: { dot: 'bg-emerald-400', text: 'text-emerald-400' },
  'In Progress': { dot: 'bg-sky-400', text: 'text-sky-400' },
  'Review Due': { dot: 'bg-amber-400', text: 'text-amber-400' },
  'Not Started': { dot: 'bg-zinc-500', text: 'text-zinc-400' },
};

export function MetadataBar({ metadata, onChange }: MetadataBarProps) {
  const statusVisual = STATUS_STYLE[metadata.status];

  return (
    <div className="grid grid-cols-2 divide-y divide-white/[0.07] rounded-lg border border-white/[0.07] bg-[#18181b]/70 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
      {/* Status */}
      <div className="px-3.5 py-2.5">
        <div className="mb-1 text-[11px] font-medium text-zinc-500">Status</div>
        <div className="flex items-center gap-1.5">
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusVisual.dot}`} />
          <select
            aria-label="Topic status"
            value={metadata.status}
            onChange={(e) =>
              onChange({ ...metadata, status: e.target.value as TopicStatus })
            }
            className={`w-full cursor-pointer bg-transparent text-[12.5px] font-medium outline-none ${statusVisual.text}`}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option} className="bg-[#1b1b1f] text-zinc-200">
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Language Core */}
      <div className="px-3.5 py-2.5">
        <div className="mb-1 text-[11px] font-medium text-zinc-500">Language</div>
        <div className="inline-flex items-center rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-[12px] font-medium text-sky-300 ring-1 ring-sky-500/20">
          {metadata.language}
        </div>
      </div>

      {/* Spaced Repetition */}
      <div className="px-3.5 py-2.5">
        <div className="mb-1 text-[11px] font-medium text-zinc-500">
          Spaced Repetition
        </div>
        <div className="truncate text-[12.5px] font-medium text-amber-300/90">
          {metadata.spacedRepetition}
        </div>
      </div>

      {/* Priority Level */}
      <div className="px-3.5 py-2.5">
        <div className="mb-1 text-[11px] font-medium text-zinc-500">
          Priority Level
        </div>
        <select
          aria-label="Priority level"
          value={metadata.priority}
          onChange={(e) =>
            onChange({ ...metadata, priority: e.target.value as PriorityLevel })
          }
          className="w-full cursor-pointer bg-transparent text-[12.5px] font-medium text-zinc-200 outline-none"
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option} value={option} className="bg-[#1b1b1f] text-zinc-200">
              {option}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
