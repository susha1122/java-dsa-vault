import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Coffee,
  HelpCircle,
  Keyboard,
  LogOut,
  PanelLeftClose,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { AuthUser } from '../../types/auth';
import type { AddActionType, TopicTreeNode } from '../../types/dsa';
import { getUserInitials } from '../../utils/user';
import { TopicActionPopover, type PopoverAnchor } from './TopicActionPopover';
import { TopicTreeItem } from './TopicTreeItem';

interface SidebarProps {
  user: AuthUser;
  isOpen: boolean;
  topics: TopicTreeNode[];
  activeNodeId: string;
  editingNodeId: string | null;
  totalNotesCount: number;
  onCloseSidebar: () => void;
  onOpenSearch: () => void;
  onSelectNode: (nodeId: string) => void;
  onToggleFolder: (folderId: string) => void;
  onAddAction: (action: AddActionType, targetFolderId: string | null) => void;
  onCommitRename: (nodeId: string, nextName: string) => void;
  onStartRename: (nodeId: string) => void;
  onCancelRename: () => void;
  onResetWorkspace: () => void;
  onLogout: () => void;
}

export function Sidebar({
  user,
  isOpen,
  topics,
  activeNodeId,
  editingNodeId,
  totalNotesCount,
  onCloseSidebar,
  onOpenSearch,
  onSelectNode,
  onToggleFolder,
  onAddAction,
  onCommitRename,
  onStartRename,
  onCancelRename,
  onResetWorkspace,
  onLogout,
}: SidebarProps) {
  const [popoverAnchor, setPopoverAnchor] = useState<PopoverAnchor | null>(null);
  const [showAccountMenu, setShowAccountMenu] = useState(false);
  const [showShortcuts, setShowShortcuts] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showAccountMenu) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        accountMenuRef.current &&
        !accountMenuRef.current.contains(event.target as Node)
      ) {
        setShowAccountMenu(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [showAccountMenu]);

  const handleOpenAddMenu = (
    targetFolderId: string | null,
    buttonEl: HTMLButtonElement
  ) => {
    if (
      popoverAnchor &&
      popoverAnchor.targetFolderId === targetFolderId
    ) {
      setPopoverAnchor(null);
      return;
    }
    const rect = buttonEl.getBoundingClientRect();
    setPopoverAnchor({
      targetFolderId,
      top: rect.bottom + 6,
      left: rect.left,
    });
  };

  const handlePopoverSelect = (
    action: AddActionType,
    targetFolderId: string | null
  ) => {
    setPopoverAnchor(null);
    onAddAction(action, targetFolderId);
  };

  return (
    <>
      <aside
        aria-label="Workspace navigation"
        className={`relative flex h-full shrink-0 flex-col border-r border-white/[0.07] bg-[#18181b] transition-[width,opacity] duration-200 ease-out ${
          isOpen ? 'w-[280px] opacity-100' : 'w-0 overflow-hidden border-r-0 opacity-0'
        }`}
      >
        {/* Top-left fixed header with Close Sidebar toggle */}
        <div className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] px-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={onCloseSidebar}
              aria-label="Close sidebar"
              title="Close Sidebar (⌘B)"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-white/[0.07] hover:text-zinc-100"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/20">
                <Coffee className="h-3.5 w-3.5" />
              </span>
              <span className="truncate text-[13px] font-semibold tracking-tight text-zinc-100">
                Java DSA Vault
              </span>
            </div>
          </div>
        </div>

        {/* Quick Search Trigger */}
        <div className="shrink-0 px-2.5 pt-2.5 pb-1">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex w-full items-center justify-between rounded-md border border-white/[0.06] bg-white/[0.03] px-2.5 py-1.5 text-[12.5px] text-zinc-400 transition-colors hover:border-white/[0.1] hover:bg-white/[0.06] hover:text-zinc-200"
          >
            <span className="flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-zinc-500" />
              <span>Quick Search</span>
            </span>
            <kbd className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-zinc-500">
              ⌘K
            </kbd>
          </button>
        </div>

        {/* Scrollable DSA TOPICS Recursive Tree */}
        <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
          <div className="group mb-1.5 flex items-center justify-between rounded-md px-2 py-1">
            <span className="text-[11px] font-semibold tracking-wider text-zinc-500">
              DSA TOPICS
            </span>

            <button
              type="button"
              aria-label="Add root DSA topic or item"
              title="Add Subtopic or Continue"
              onClick={(e) => {
                e.stopPropagation();
                handleOpenAddMenu(null, e.currentTarget);
              }}
              className={`flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-opacity hover:bg-white/[0.1] hover:text-white ${
                popoverAnchor?.targetFolderId === null
                  ? 'bg-white/[0.1] text-white opacity-100'
                  : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100'
              }`}
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav aria-label="DSA topics tree" className="space-y-0.5">
            {topics.map((node) => (
              <TopicTreeItem
                key={node.id}
                node={node}
                depth={0}
                activeNodeId={activeNodeId}
                editingNodeId={editingNodeId}
                openMenuFolderId={
                  popoverAnchor ? popoverAnchor.targetFolderId : undefined
                }
                onSelectNode={onSelectNode}
                onToggleFolder={onToggleFolder}
                onOpenAddMenu={(folderId, btn) => handleOpenAddMenu(folderId, btn)}
                onCommitRename={onCommitRename}
                onStartRename={onStartRename}
                onCancelRename={onCancelRename}
              />
            ))}
          </nav>
        </div>

        {/* Pinned Bottom User Profile Preview */}
        <div
          ref={accountMenuRef}
          className="relative shrink-0 border-t border-white/[0.06] bg-[#161619] p-2.5"
        >
          {showAccountMenu && (
            <div className="absolute right-2.5 bottom-14 left-2.5 z-40 rounded-lg border border-white/[0.1] bg-[#1f1f23] p-1.5 shadow-2xl shadow-black/70">
              <div className="border-b border-white/[0.07] px-2.5 py-2">
                <div className="truncate text-[12.5px] font-medium text-zinc-100">
                  {user.full_name}
                </div>
                <div className="truncate text-[11px] text-zinc-500">
                  {user.email}
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowShortcuts((prev) => !prev);
                }}
                className="mt-1 flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12.5px] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
              >
                <Keyboard className="h-3.5 w-3.5 text-zinc-400" />
                <span>Keyboard Shortcuts</span>
              </button>

              {showShortcuts && (
                <div className="mx-1.5 my-1 space-y-1 rounded-md bg-black/30 px-2.5 py-2 text-[11px] text-zinc-400">
                  <div className="flex justify-between">
                    <span>Quick Search</span>
                    <kbd className="text-zinc-300">Ctrl / ⌘ + K</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Toggle Sidebar</span>
                    <kbd className="text-zinc-300">Ctrl / ⌘ + B</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span>Rename Topic</span>
                    <span className="text-zinc-300">Double-click</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setShowAccountMenu(false);
                  onResetWorkspace();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12.5px] text-zinc-300 hover:bg-white/[0.07] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
                <span>Reset Vault to Default</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowAccountMenu(false);
                  onLogout();
                }}
                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-[12.5px] text-rose-400 hover:bg-rose-500/10"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Log out</span>
              </button>
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowAccountMenu((prev) => !prev)}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md px-1.5 py-1 text-left transition-colors hover:bg-white/[0.05]"
            >
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-gradient-to-br from-amber-500/20 to-amber-700/20 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-500/25">
                {getUserInitials(user)}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1">
                  <span className="truncate text-[12.5px] font-medium text-zinc-200">
                    {user.nickname}&apos;s Space
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                </div>
                <div className="truncate text-[11px] text-zinc-500">
                  Free Plan &bull; {totalNotesCount}{' '}
                  {totalNotesCount === 1 ? 'note' : 'notes'}
                </div>
              </div>
            </button>

            <button
              type="button"
              aria-label="Workspace settings and help"
              title="Settings & Help"
              onClick={() => setShowAccountMenu((prev) => !prev)}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-white/[0.06] hover:text-zinc-200"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <TopicActionPopover
        anchor={popoverAnchor}
        onSelect={handlePopoverSelect}
        onClose={() => setPopoverAnchor(null)}
      />
    </>
  );
}
