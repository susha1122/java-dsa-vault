import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  CornerDownRight,
  Folder,
  Hash,
  Plus,
} from 'lucide-react';
import type { TopicStatus, TopicTreeNode } from '../../types/dsa';

interface TopicTreeItemProps {
  node: TopicTreeNode;
  depth: number;
  activeNodeId: string;
  editingNodeId: string | null;
  openMenuFolderId: string | null | undefined;
  onSelectNode: (nodeId: string) => void;
  onToggleFolder: (folderId: string) => void;
  onOpenAddMenu: (
    folderId: string,
    buttonEl: HTMLButtonElement
  ) => void;
  onCommitRename: (nodeId: string, nextName: string) => void;
  onStartRename: (nodeId: string) => void;
  onCancelRename: () => void;
}

const STATUS_DOT_COLOR: Record<TopicStatus, string> = {
  Mastered: 'bg-emerald-400',
  'In Progress': 'bg-sky-400',
  'Review Due': 'bg-amber-400',
  'Not Started': 'bg-zinc-600',
};

function splitLeadingEmoji(name: string): { emoji: string | null; label: string } {
  const match = name.match(/^(📄|📝)\s+(.*)$/);
  if (match && match[1] && match[2] !== undefined) {
    return { emoji: match[1], label: match[2] };
  }
  return { emoji: null, label: name };
}

export function TopicTreeItem({
  node,
  depth,
  activeNodeId,
  editingNodeId,
  openMenuFolderId,
  onSelectNode,
  onToggleFolder,
  onOpenAddMenu,
  onCommitRename,
  onStartRename,
  onCancelRename,
}: TopicTreeItemProps) {
  const isEditing = editingNodeId === node.id;
  const isSelected = activeNodeId === node.id;
  const isMenuOpenForNode =
    node.kind === 'folder' && openMenuFolderId === node.id;

  const [draftName, setDraftName] = useState(node.name);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDraftName(node.name);
  }, [node.name]);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const indentPx = 8 + depth * 14;

  const commitDraft = () => {
    onCommitRename(node.id, draftName);
  };

  if (node.kind === 'folder') {
    return (
      <div>
        <div
          style={{ paddingLeft: `${indentPx}px` }}
          onClick={() => {
            onToggleFolder(node.id);
            onSelectNode(node.id);
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            onStartRename(node.id);
          }}
          className={`group relative flex cursor-pointer items-center gap-1.5 rounded-md py-1.5 pr-1.5 text-[13px] transition-colors ${
            isSelected
              ? 'bg-white/[0.07] text-zinc-100'
              : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
          }`}
        >
          <button
            type="button"
            aria-label={node.isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFolder(node.id);
            }}
            className="flex h-4 w-4 shrink-0 items-center justify-center rounded text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200"
          >
            {node.isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronRight className="h-3.5 w-3.5" />
            )}
          </button>

          {depth === 0 ? (
            <Hash className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
          ) : (
            <span className="flex shrink-0 items-center gap-1 text-zinc-500">
              <CornerDownRight className="h-3 w-3 opacity-60" />
              <Folder className="h-3.5 w-3.5 text-zinc-400" />
            </span>
          )}

          {isEditing ? (
            <input
              ref={inputRef}
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onBlur={commitDraft}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitDraft();
                } else if (e.key === 'Escape') {
                  setDraftName(node.name);
                  onCancelRename();
                }
              }}
              className="min-w-0 flex-1 rounded bg-[#27272c] px-1.5 py-0.5 text-[13px] text-zinc-100 outline-none ring-1 ring-sky-500/60"
            />
          ) : (
            <span className="min-w-0 flex-1 truncate font-medium">
              {node.name}
            </span>
          )}

          <button
            type="button"
            aria-label={`Add inside ${node.name}`}
            title="Add subtopic or continue"
            onClick={(e) => {
              e.stopPropagation();
              onOpenAddMenu(node.id, e.currentTarget);
            }}
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-zinc-400 transition-opacity hover:bg-white/[0.1] hover:text-white ${
              isMenuOpenForNode
                ? 'bg-white/[0.1] text-white opacity-100'
                : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        {node.isExpanded && node.children.length > 0 && (
          <div className="relative">
            <div
              style={{ left: `${indentPx + 7}px` }}
              className="pointer-events-none absolute top-0 bottom-1 w-px bg-white/[0.06]"
            />
            {node.children.map((child) => (
              <TopicTreeItem
                key={child.id}
                node={child}
                depth={depth + 1}
                activeNodeId={activeNodeId}
                editingNodeId={editingNodeId}
                openMenuFolderId={openMenuFolderId}
                onSelectNode={onSelectNode}
                onToggleFolder={onToggleFolder}
                onOpenAddMenu={onOpenAddMenu}
                onCommitRename={onCommitRename}
                onStartRename={onStartRename}
                onCancelRename={onCancelRename}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  const { emoji, label } = splitLeadingEmoji(node.name);
  const questionCount = node.questions?.length ?? 0;

  return (
    <div
      style={{ paddingLeft: `${indentPx + 18}px` }}
      onClick={() => onSelectNode(node.id)}
      onDoubleClick={(e) => {
        e.stopPropagation();
        onStartRename(node.id);
      }}
      className={`group flex cursor-pointer items-center gap-2 rounded-md py-1.5 pr-2 text-[13px] transition-colors ${
        isSelected
          ? 'bg-white/[0.08] font-medium text-zinc-100 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]'
          : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-200'
      }`}
    >
      <span className="shrink-0 text-[13px] leading-none">
        {emoji ?? (node.fileType === 'learning' ? '📄' : '📝')}
      </span>

      {isEditing ? (
        <input
          ref={inputRef}
          value={draftName}
          onChange={(e) => setDraftName(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commitDraft();
            } else if (e.key === 'Escape') {
              setDraftName(node.name);
              onCancelRename();
            }
          }}
          className="min-w-0 flex-1 rounded bg-[#27272c] px-1.5 py-0.5 text-[13px] text-zinc-100 outline-none ring-1 ring-sky-500/60"
        />
      ) : (
        <span className="min-w-0 flex-1 truncate">{label}</span>
      )}

      {node.fileType === 'learning' ? (
        <span
          title={node.metadata.status}
          className={`h-1.5 w-1.5 shrink-0 rounded-full ${STATUS_DOT_COLOR[node.metadata.status]}`}
        />
      ) : (
        <span className="shrink-0 text-[11px] font-medium tabular-nums text-zinc-500">
          {questionCount}
        </span>
      )}
    </div>
  );
}
