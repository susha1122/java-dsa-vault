import { Fragment, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Cloud,
  FileText,
  ListChecks,
  Loader2,
  MoreHorizontal,
  PanelLeftOpen,
  Pencil,
  Share2,
  Star,
  Trash2,
} from 'lucide-react';
import type { WorkspaceSyncStatus } from '../../hooks/useWorkspaceState';
import type { AuthUser } from '../../types/auth';
import type { FileNode, TopicTreeNode } from '../../types/dsa';
import { getUserInitials } from '../../utils/user';

interface TopNavBarProps {
  user: AuthUser;
  sidebarOpen: boolean;
  syncStatus: WorkspaceSyncStatus;
  breadcrumbPath: TopicTreeNode[];
  activeNode: TopicTreeNode | null;
  siblingLearning: FileNode | null;
  siblingQuestions: FileNode | null;
  onOpenSidebar: () => void;
  onSelectNode: (nodeId: string) => void;
  onToggleStar: (fileId: string) => void;
  onRenameNode: (nodeId: string) => void;
  onDeleteNode: (nodeId: string) => void;
  onRetrySync: () => void;
}

export function TopNavBar({
  user,
  sidebarOpen,
  syncStatus,
  breadcrumbPath,
  activeNode,
  siblingLearning,
  siblingQuestions,
  onOpenSidebar,
  onSelectNode,
  onToggleStar,
  onRenameNode,
  onDeleteNode,
  onRetrySync,
}: TopNavBarProps) {
  const [sharedToast, setSharedToast] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [menuOpen]);

  const handleShare = async () => {
    const pathText = [
      'Java DSA Vault',
      ...breadcrumbPath.map((node) => node.name),
    ].join(' / ');

    try {
      await navigator.clipboard.writeText(pathText);
    } catch {
      // Clipboard unavailable in restricted context; still show feedback
    }
    setSharedToast(true);
    window.setTimeout(() => setSharedToast(false), 1800);
  };

  const activeFile = activeNode?.kind === 'file' ? activeNode : null;
  const showModeSwitcher = Boolean(
    activeFile && siblingLearning && siblingQuestions
  );

  return (
    <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#141416]/95 px-4 backdrop-blur-sm">
      {/* Left: Open Sidebar toggle (when collapsed) + Breadcrumbs + Doc/Questions Switcher */}
      <div className="flex min-w-0 items-center gap-2.5">
        {!sidebarOpen && (
          <button
            type="button"
            onClick={onOpenSidebar}
            aria-label="Open sidebar"
            title="Open Sidebar (⌘B)"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.07] hover:text-zinc-100"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </button>
        )}

        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-[12.5px] text-zinc-400"
        >
          <span className="hidden shrink-0 font-medium text-zinc-400 sm:inline">
            Java DSA Vault
          </span>

          {breadcrumbPath.map((node, index) => {
            const isLast = index === breadcrumbPath.length - 1;
            return (
              <Fragment key={node.id}>
                <span className="hidden text-zinc-600 sm:inline">/</span>
                {index > 0 && (
                  <span className="text-zinc-600 sm:hidden">/</span>
                )}
                <button
                  type="button"
                  onClick={() => onSelectNode(node.id)}
                  className={`truncate rounded px-1 py-0.5 transition-colors hover:bg-white/[0.06] ${
                    isLast
                      ? 'font-medium text-zinc-200'
                      : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {node.name}
                </button>
              </Fragment>
            );
          })}
        </nav>

        {showModeSwitcher && siblingLearning && siblingQuestions && activeFile && (
          <div className="ml-2 hidden items-center rounded-lg border border-white/[0.07] bg-[#1a1a1e] p-0.5 md:inline-flex">
            <button
              type="button"
              onClick={() => onSelectNode(siblingLearning.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                activeFile.id === siblingLearning.id
                  ? 'bg-white/[0.1] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <FileText className="h-3 w-3" />
              <span>Document</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectNode(siblingQuestions.id)}
              className={`inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[11.5px] font-medium transition-colors ${
                activeFile.id === siblingQuestions.id
                  ? 'bg-white/[0.1] text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <ListChecks className="h-3 w-3" />
              <span>Questions</span>
            </button>
          </div>
        )}
      </div>

      {/* Right: Sync indicator, Status badge, Share, Star, More menu, Profile Avatar */}
      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {syncStatus === 'error' ? (
          <button
            type="button"
            onClick={onRetrySync}
            title="Failed to save to database. Click to retry."
            className="inline-flex items-center gap-1 rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <AlertCircle className="h-3 w-3" />
            <span className="hidden sm:inline">Retry sync</span>
          </button>
        ) : (
          <span
            title={
              syncStatus === 'saving'
                ? 'Saving to PostgreSQL...'
                : 'Synced to PostgreSQL'
            }
            className="hidden items-center gap-1 text-[11px] text-zinc-500 sm:inline-flex"
          >
            {syncStatus === 'saving' || syncStatus === 'loading' ? (
              <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
            ) : (
              <Cloud className="h-3 w-3 text-emerald-400/80" />
            )}
          </span>
        )}

        {activeFile && (
          <div className="hidden items-center gap-2 lg:flex">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11.5px] font-medium text-emerald-400 ring-1 ring-emerald-500/20">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {activeFile.metadata.status}
            </span>
            <span className="text-[11.5px] text-zinc-500">
              {activeFile.updatedAt}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.07] hover:text-white"
        >
          {sharedToast ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-emerald-300">Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5 text-zinc-400" />
              <span className="hidden sm:inline">Share</span>
            </>
          )}
        </button>

        {activeFile && (
          <button
            type="button"
            onClick={() => onToggleStar(activeFile.id)}
            aria-label={activeFile.starred ? 'Unstar page' : 'Star page'}
            title={activeFile.starred ? 'Starred' : 'Star this page'}
            className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.07] hover:text-amber-300"
          >
            <Star
              className={`h-4 w-4 ${
                activeFile.starred
                  ? 'fill-amber-400 text-amber-400'
                  : 'text-zinc-400'
              }`}
            />
          </button>
        )}

        {activeNode && (
          <div ref={menuRef} className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="Page actions"
              className="flex h-7 w-7 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.07] hover:text-zinc-100"
            >
              <MoreHorizontal className="h-4 w-4" />
            </button>

            {menuOpen && (
              <div className="absolute top-9 right-0 z-40 w-44 rounded-lg border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-xl shadow-black/60">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onRenameNode(activeNode.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] text-zinc-200 hover:bg-white/[0.08]"
                >
                  <Pencil className="h-3.5 w-3.5 text-zinc-400" />
                  <span>Rename</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onDeleteNode(activeNode.id);
                  }}
                  className="flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-[12.5px] text-rose-400 hover:bg-rose-500/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </div>
        )}

        <div
          title={`${user.full_name} (${user.email})`}
          className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-sky-500/20 text-[11px] font-semibold text-sky-300 ring-1 ring-sky-400/30"
        >
          {getUserInitials(user)}
        </div>
      </div>
    </header>
  );
}
