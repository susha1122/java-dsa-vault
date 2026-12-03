import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar/Sidebar';
import { FolderView } from '../components/Workspace/FolderView';
import { LearningView } from '../components/Workspace/LearningView';
import { QuestionsView } from '../components/Workspace/QuestionsView';
import { SearchModal } from '../components/Workspace/SearchModal';
import { TopNavBar } from '../components/Workspace/TopNavBar';
import { useAuth } from '../context/AuthContext';
import { useWorkspaceState } from '../hooks/useWorkspaceState';
import type { AuthUser } from '../types/auth';
import type { AddActionType, FileNode } from '../types/dsa';
import {
  addContinueFilesToTree,
  addSubtopicToTree,
  countFilesInTree,
  deleteNodeInTree,
  expandAncestorsInTree,
  findFirstFileId,
  findNodeById,
  findNodePath,
  findSiblingFile,
  renameNodeInTree,
  toggleFolderInTree,
  updateFileInTree,
} from '../utils/tree';

export function DashboardPage() {
  const { user } = useAuth();
  if (!user) {
    return null;
  }
  return <DashboardWorkspace user={user} />;
}

function DashboardWorkspace({ user }: { user: AuthUser }) {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const {
    topics,
    activeNodeId,
    sidebarOpen,
    syncStatus,
    setTopics,
    setActiveNodeId,
    setSidebarOpen,
    resetToDefault,
    flushSave,
    retrySync,
  } = useWorkspaceState(user.id);

  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  const activeNode = useMemo(
    () => findNodeById(topics, activeNodeId),
    [topics, activeNodeId]
  );

  const breadcrumbPath = useMemo(
    () => findNodePath(topics, activeNodeId) ?? [],
    [topics, activeNodeId]
  );

  const siblingLearning = useMemo(
    () =>
      activeNode?.kind === 'file'
        ? findSiblingFile(topics, activeNode.id, 'learning')
        : null,
    [topics, activeNode]
  );

  const siblingQuestions = useMemo(
    () =>
      activeNode?.kind === 'file'
        ? findSiblingFile(topics, activeNode.id, 'questions')
        : null,
    [topics, activeNode]
  );

  const totalNotesCount = useMemo(() => countFilesInTree(topics), [topics]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      } else if (
        (event.metaKey || event.ctrlKey) &&
        event.key.toLowerCase() === 'b'
      ) {
        event.preventDefault();
        setSidebarOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setSidebarOpen]);

  const handleSelectNode = useCallback(
    (nodeId: string) => {
      setActiveNodeId(nodeId);
      setTopics((prev) => expandAncestorsInTree(prev, nodeId));
    },
    [setActiveNodeId, setTopics]
  );

  const handleToggleFolder = useCallback(
    (folderId: string) => {
      setTopics((prev) => toggleFolderInTree(prev, folderId));
    },
    [setTopics]
  );

  const handleAddAction = useCallback(
    (action: AddActionType, targetFolderId: string | null) => {
      if (action === 'subtopic') {
        const result = addSubtopicToTree(topics, targetFolderId, 'New Subtopic');
        setTopics(result.nodes);
        setActiveNodeId(result.createdFolder.id);
        setEditingNodeId(result.createdFolder.id);
        return;
      }

      const result = addContinueFilesToTree(topics, targetFolderId);
      setTopics(result.nodes);
      setActiveNodeId(result.learningFile.id);
      setEditingNodeId(null);
    },
    [topics, setTopics, setActiveNodeId]
  );

  const handleCommitRename = useCallback(
    (nodeId: string, nextName: string) => {
      setTopics((prev) => renameNodeInTree(prev, nodeId, nextName));
      setEditingNodeId(null);
    },
    [setTopics]
  );

  const handleDeleteNode = useCallback(
    (nodeId: string) => {
      const nextTopics = deleteNodeInTree(topics, nodeId);
      setTopics(nextTopics);
      if (
        activeNodeId === nodeId ||
        findNodeById(nextTopics, activeNodeId) === null
      ) {
        const fallbackId =
          findFirstFileId(nextTopics) ?? nextTopics[0]?.id ?? '';
        setActiveNodeId(fallbackId);
      }
    },
    [topics, activeNodeId, setTopics, setActiveNodeId]
  );

  const handleUpdateFile = useCallback(
    (updated: FileNode) => {
      setTopics((prev) => updateFileInTree(prev, updated.id, () => updated));
    },
    [setTopics]
  );

  const handleToggleStar = useCallback(
    (fileId: string) => {
      setTopics((prev) =>
        updateFileInTree(prev, fileId, (file) => ({
          ...file,
          starred: !file.starred,
        }))
      );
    },
    [setTopics]
  );

  const handleResetWorkspace = useCallback(() => {
    setEditingNodeId(null);
    void resetToDefault();
  }, [resetToDefault]);

  const handleLogout = useCallback(async () => {
    await flushSave();
    await logout();
    navigate('/login', { replace: true });
  }, [flushSave, logout, navigate]);

  if (syncStatus === 'loading') {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#141416] text-zinc-300">
        <div className="flex items-center gap-3 rounded-full border border-white/[0.08] bg-[#1b1b1f] px-5 py-2.5 text-[13px] shadow-xl">
          <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
          <span>Loading your DSA workspace...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#141416] text-zinc-100">
      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        topics={topics}
        activeNodeId={activeNodeId}
        editingNodeId={editingNodeId}
        totalNotesCount={totalNotesCount}
        onCloseSidebar={() => setSidebarOpen(false)}
        onOpenSearch={() => setSearchOpen(true)}
        onSelectNode={handleSelectNode}
        onToggleFolder={handleToggleFolder}
        onAddAction={handleAddAction}
        onCommitRename={handleCommitRename}
        onStartRename={(nodeId) => setEditingNodeId(nodeId)}
        onCancelRename={() => setEditingNodeId(null)}
        onResetWorkspace={handleResetWorkspace}
        onLogout={() => {
          void handleLogout();
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col bg-[#141416]">
        <TopNavBar
          user={user}
          sidebarOpen={sidebarOpen}
          syncStatus={syncStatus}
          breadcrumbPath={breadcrumbPath}
          activeNode={activeNode}
          siblingLearning={siblingLearning}
          siblingQuestions={siblingQuestions}
          onOpenSidebar={() => setSidebarOpen(true)}
          onSelectNode={handleSelectNode}
          onToggleStar={handleToggleStar}
          onRenameNode={(nodeId) => {
            if (!sidebarOpen) setSidebarOpen(true);
            setEditingNodeId(nodeId);
          }}
          onDeleteNode={handleDeleteNode}
          onRetrySync={retrySync}
        />

        <main className="min-h-0 flex-1 overflow-y-auto">
          {!activeNode ? (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <p className="text-[15px] font-medium text-zinc-200">
                No DSA topic selected
              </p>
              <p className="mt-1 text-[13px] text-zinc-500">
                Select a topic from the sidebar or create a new subtopic to begin.
              </p>
              <div className="mt-5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleAddAction('subtopic', null)}
                  className="rounded-lg border border-white/[0.1] bg-white/[0.05] px-3.5 py-2 text-[13px] font-medium text-zinc-200 hover:bg-white/[0.09]"
                >
                  Create Root Topic
                </button>
                <button
                  type="button"
                  onClick={handleResetWorkspace}
                  className="rounded-lg px-3.5 py-2 text-[13px] text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-200"
                >
                  Restore Default Vault
                </button>
              </div>
            </div>
          ) : activeNode.kind === 'folder' ? (
            <FolderView
              folder={activeNode}
              onSelectNode={handleSelectNode}
              onAddAction={(action, folderId) => handleAddAction(action, folderId)}
            />
          ) : activeNode.fileType === 'learning' ? (
            <LearningView
              key={activeNode.id}
              file={activeNode}
              onUpdateFile={handleUpdateFile}
            />
          ) : (
            <QuestionsView
              key={activeNode.id}
              file={activeNode}
              onUpdateFile={handleUpdateFile}
            />
          )}
        </main>
      </div>

      <SearchModal
        isOpen={searchOpen}
        topics={topics}
        onClose={() => setSearchOpen(false)}
        onSelectNode={handleSelectNode}
      />
    </div>
  );
}
