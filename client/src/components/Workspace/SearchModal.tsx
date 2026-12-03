import { useEffect, useMemo, useRef, useState } from 'react';
import { Folder, Search, X } from 'lucide-react';
import type { TopicTreeNode } from '../../types/dsa';
import { flattenSearchableNodes } from '../../utils/tree';

interface SearchModalProps {
  isOpen: boolean;
  topics: TopicTreeNode[];
  onClose: () => void;
  onSelectNode: (nodeId: string) => void;
}

export function SearchModal({
  isOpen,
  topics,
  onClose,
  onSelectNode,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const entries = useMemo(() => flattenSearchableNodes(topics), [topics]);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return entries;
    return entries.filter(({ node, breadcrumb }) => {
      const target = `${breadcrumb.join(' ')} ${node.name}`.toLowerCase();
      return target.includes(trimmed);
    });
  }, [entries, query]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [isOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen) return null;

  const choose = (nodeId: string) => {
    onSelectNode(nodeId);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-20 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="Quick search"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-xl border border-white/[0.1] bg-[#1a1a1e] shadow-2xl shadow-black/80"
      >
        <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-3.5 py-2.5">
          <Search className="h-4 w-4 text-zinc-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                onClose();
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((idx) =>
                  results.length === 0 ? 0 : (idx + 1) % results.length
                );
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((idx) =>
                  results.length === 0
                    ? 0
                    : (idx - 1 + results.length) % results.length
                );
              } else if (e.key === 'Enter' && results[activeIndex]) {
                e.preventDefault();
                choose(results[activeIndex].node.id);
              }
            }}
            placeholder="Jump to any Java DSA topic, subtopic, or sheet..."
            className="min-w-0 flex-1 bg-transparent text-[13.5px] text-zinc-100 placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-zinc-500 hover:bg-white/[0.06] hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-8 text-center text-[13px] text-zinc-500">
              No matching topics or notes found.
            </div>
          ) : (
            results.map(({ node, breadcrumb }, index) => (
              <button
                key={node.id}
                type="button"
                onClick={() => choose(node.id)}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left transition-colors ${
                  index === activeIndex
                    ? 'bg-white/[0.08] text-zinc-100'
                    : 'text-zinc-300 hover:bg-white/[0.05]'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  {node.kind === 'folder' ? (
                    <Folder className="h-4 w-4 shrink-0 text-sky-400" />
                  ) : (
                    <span className="shrink-0 text-sm">
                      {node.fileType === 'learning' ? '📄' : '📝'}
                    </span>
                  )}
                  <span className="truncate text-[13px] font-medium">
                    {node.name}
                  </span>
                </div>
                {breadcrumb.length > 0 && (
                  <span className="shrink-0 truncate text-[11px] text-zinc-500">
                    {breadcrumb.join(' / ')}
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
