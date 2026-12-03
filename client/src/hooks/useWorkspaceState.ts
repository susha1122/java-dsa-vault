import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchWorkspace,
  resetWorkspace as resetWorkspaceApi,
  saveWorkspace,
  type WorkspaceStatePayload,
} from '../api/workspace';
import {
  DEFAULT_ACTIVE_NODE_ID,
  INITIAL_TOPICS,
} from '../data/initialTopics';
import type { TopicTreeNode } from '../types/dsa';

export type WorkspaceSyncStatus = 'loading' | 'saving' | 'saved' | 'error';

const SAVE_DEBOUNCE_MS = 450;

export function useWorkspaceState(userId: string) {
  const [topics, setTopicsState] = useState<TopicTreeNode[]>(INITIAL_TOPICS);
  const [activeNodeId, setActiveNodeIdState] = useState<string>(
    DEFAULT_ACTIVE_NODE_ID
  );
  const [sidebarOpen, setSidebarOpenState] = useState<boolean>(true);
  const [syncStatus, setSyncStatus] = useState<WorkspaceSyncStatus>('loading');

  const isHydratedRef = useRef(false);
  const isDirtyRef = useRef(false);
  const debounceTimerRef = useRef<number | null>(null);
  const latestPayloadRef = useRef<WorkspaceStatePayload>({
    topics: INITIAL_TOPICS,
    activeNodeId: DEFAULT_ACTIVE_NODE_ID,
    sidebarOpen: true,
  });

  const persistNow = useCallback(async (keepalive = false) => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (!isHydratedRef.current || !isDirtyRef.current) {
      return;
    }

    isDirtyRef.current = false;
    setSyncStatus('saving');
    try {
      await saveWorkspace(latestPayloadRef.current, keepalive);
      setSyncStatus('saved');
    } catch {
      isDirtyRef.current = true;
      setSyncStatus('error');
    }
  }, []);

  const schedulePersist = useCallback(() => {
    if (!isHydratedRef.current) return;
    isDirtyRef.current = true;
    setSyncStatus('saving');

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      debounceTimerRef.current = null;
      void persistNow(false);
    }, SAVE_DEBOUNCE_MS);
  }, [persistNow]);

  useEffect(() => {
    let cancelled = false;
    isHydratedRef.current = false;
    isDirtyRef.current = false;
    setSyncStatus('loading');

    void fetchWorkspace()
      .then((workspace) => {
        if (cancelled) return;
        latestPayloadRef.current = workspace;
        setTopicsState(workspace.topics);
        setActiveNodeIdState(workspace.activeNodeId);
        setSidebarOpenState(workspace.sidebarOpen);
        isHydratedRef.current = true;
        setSyncStatus('saved');
      })
      .catch(() => {
        if (cancelled) return;
        isHydratedRef.current = true;
        setSyncStatus('error');
      });

    return () => {
      cancelled = true;
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [userId]);

  useEffect(() => {
    const handleVisibilityOrUnload = () => {
      if (document.visibilityState === 'hidden') {
        void persistNow(true);
      }
    };
    const handleBeforeUnload = () => {
      void persistNow(true);
    };

    document.addEventListener('visibilitychange', handleVisibilityOrUnload);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityOrUnload);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [persistNow]);

  const setTopics = useCallback(
    (
      updater:
        | TopicTreeNode[]
        | ((prev: TopicTreeNode[]) => TopicTreeNode[])
    ) => {
      setTopicsState((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : updater;
        latestPayloadRef.current = {
          ...latestPayloadRef.current,
          topics: next,
        };
        return next;
      });
      schedulePersist();
    },
    [schedulePersist]
  );

  const setActiveNodeId = useCallback(
    (updater: string | ((prev: string) => string)) => {
      setActiveNodeIdState((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : updater;
        latestPayloadRef.current = {
          ...latestPayloadRef.current,
          activeNodeId: next,
        };
        return next;
      });
      schedulePersist();
    },
    [schedulePersist]
  );

  const setSidebarOpen = useCallback(
    (updater: boolean | ((prev: boolean) => boolean)) => {
      setSidebarOpenState((prev) => {
        const next =
          typeof updater === 'function' ? updater(prev) : updater;
        latestPayloadRef.current = {
          ...latestPayloadRef.current,
          sidebarOpen: next,
        };
        return next;
      });
      schedulePersist();
    },
    [schedulePersist]
  );

  const resetToDefault = useCallback(async () => {
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    isDirtyRef.current = false;
    setSyncStatus('saving');
    try {
      const resetState = await resetWorkspaceApi();
      latestPayloadRef.current = resetState;
      setTopicsState(resetState.topics);
      setActiveNodeIdState(resetState.activeNodeId);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  }, []);

  return {
    topics,
    activeNodeId,
    sidebarOpen,
    syncStatus,
    setTopics,
    setActiveNodeId,
    setSidebarOpen,
    resetToDefault,
    flushSave: () => persistNow(false),
    retrySync: () => {
      isDirtyRef.current = true;
      void persistNow(false);
    },
  };
}
