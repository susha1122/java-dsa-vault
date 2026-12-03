import type { TopicTreeNode } from '../types/dsa';
import { API_BASE_URL, ApiError, parseErrorMessage } from './client';

export interface WorkspaceStatePayload {
  topics: TopicTreeNode[];
  activeNodeId: string;
  sidebarOpen: boolean;
}

export interface WorkspaceResponse {
  workspace: WorkspaceStatePayload & {
    updatedAt: string;
  };
}

export async function fetchWorkspace(): Promise<WorkspaceStatePayload> {
  const response = await fetch(`${API_BASE_URL}/api/workspace`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as WorkspaceResponse;
  return {
    topics: data.workspace.topics,
    activeNodeId: data.workspace.activeNodeId,
    sidebarOpen: data.workspace.sidebarOpen,
  };
}

export async function saveWorkspace(
  payload: WorkspaceStatePayload,
  keepalive = false
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/workspace`, {
    method: 'PUT',
    credentials: 'include',
    keepalive,
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }
}

export async function resetWorkspace(): Promise<WorkspaceStatePayload> {
  const response = await fetch(`${API_BASE_URL}/api/workspace/reset`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    throw new ApiError(await parseErrorMessage(response), response.status);
  }

  const data = (await response.json()) as WorkspaceResponse;
  return {
    topics: data.workspace.topics,
    activeNodeId: data.workspace.activeNodeId,
    sidebarOpen: data.workspace.sidebarOpen,
  };
}
