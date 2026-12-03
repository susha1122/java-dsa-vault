import { useEffect, useRef } from 'react';
import { FileStack, FolderPlus } from 'lucide-react';
import type { AddActionType } from '../../types/dsa';

export interface PopoverAnchor {
  targetFolderId: string | null;
  top: number;
  left: number;
}

interface TopicActionPopoverProps {
  anchor: PopoverAnchor | null;
  onSelect: (action: AddActionType, targetFolderId: string | null) => void;
  onClose: () => void;
}

export function TopicActionPopover({
  anchor,
  onSelect,
  onClose,
}: TopicActionPopoverProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!anchor) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [anchor, onClose]);

  if (!anchor) return null;

  const clampedTop =
    typeof window !== 'undefined'
      ? Math.min(anchor.top, window.innerHeight - 120)
      : anchor.top;
  const clampedLeft =
    typeof window !== 'undefined'
      ? Math.min(anchor.left, window.innerWidth - 216)
      : anchor.left;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Add topic item"
      style={{ top: clampedTop, left: clampedLeft }}
      className="fixed z-50 w-52 rounded-lg border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-2xl shadow-black/60 backdrop-blur-md"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        role="menuitem"
        onClick={() => onSelect('subtopic', anchor.targetFolderId)}
        className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
      >
        <FolderPlus className="h-4 w-4 shrink-0 text-sky-400" />
        <div className="min-w-0 flex-1">
          <div className="font-medium leading-tight">Subtopic</div>
          <div className="text-[11px] text-zinc-500">Nested collapsible folder</div>
        </div>
      </button>

      <button
        type="button"
        role="menuitem"
        onClick={() => onSelect('continue', anchor.targetFolderId)}
        className="mt-0.5 flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-[13px] text-zinc-200 transition-colors hover:bg-white/[0.08] hover:text-white"
      >
        <FileStack className="h-4 w-4 shrink-0 text-emerald-400" />
        <div className="min-w-0 flex-1">
          <div className="font-medium leading-tight">Continue</div>
          <div className="text-[11px] text-zinc-500">📄 Learning &amp; 📝 Questions</div>
        </div>
      </button>
    </div>
  );
}
