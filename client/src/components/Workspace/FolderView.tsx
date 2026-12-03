import { FileStack, Folder, FolderPlus } from 'lucide-react';
import type { AddActionType, FolderNode } from '../../types/dsa';

interface FolderViewProps {
  folder: FolderNode;
  onSelectNode: (nodeId: string) => void;
  onAddAction: (action: AddActionType, targetFolderId: string) => void;
}

export function FolderView({
  folder,
  onSelectNode,
  onAddAction,
}: FolderViewProps) {
  return (
    <div className="mx-auto w-full max-w-[820px] px-5 pt-10 pb-20 sm:px-10">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11.5px] text-zinc-400">
            <Folder className="h-3.5 w-3.5 text-sky-400" />
            <span>Topic Folder</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-50">
            {folder.name}
          </h1>
          <p className="mt-1.5 text-[14px] text-zinc-400">
            {folder.children.length}{' '}
            {folder.children.length === 1 ? 'item' : 'items'} inside this topic.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAddAction('subtopic', folder.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.09] bg-white/[0.03] px-3 py-1.5 text-[12.5px] font-medium text-zinc-200 transition-colors hover:bg-white/[0.07]"
          >
            <FolderPlus className="h-3.5 w-3.5 text-sky-400" />
            <span>Subtopic</span>
          </button>

          <button
            type="button"
            onClick={() => onAddAction('continue', folder.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-3 py-1.5 text-[12.5px] font-medium text-emerald-300 transition-colors hover:bg-emerald-500/20"
          >
            <FileStack className="h-3.5 w-3.5" />
            <span>Continue</span>
          </button>
        </div>
      </div>

      {folder.children.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.1] bg-[#18181b]/40 px-6 py-12 text-center">
          <p className="text-[14px] text-zinc-300">This topic folder is empty.</p>
          <p className="mt-1 text-[12.5px] text-zinc-500">
            Create a nested <strong className="text-zinc-300">Subtopic</strong>{' '}
            folder or click <strong className="text-zinc-300">Continue</strong>{' '}
            to generate 📄 Learning and 📝 Questions files.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {folder.children.map((child) => (
            <button
              key={child.id}
              type="button"
              onClick={() => onSelectNode(child.id)}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#18181b]/80 p-4 text-left transition-colors hover:border-white/[0.16] hover:bg-[#1e1e23]"
            >
              <div className="flex min-w-0 items-center gap-3">
                {child.kind === 'folder' ? (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400 ring-1 ring-sky-500/20">
                    <Folder className="h-4 w-4" />
                  </span>
                ) : (
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-base">
                    {child.fileType === 'learning' ? '📄' : '📝'}
                  </span>
                )}

                <div className="min-w-0">
                  <div className="truncate text-[13.5px] font-medium text-zinc-100">
                    {child.name}
                  </div>
                  <div className="text-[11.5px] text-zinc-500">
                    {child.kind === 'folder'
                      ? `${child.children.length} nested items`
                      : child.metadata.status}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
