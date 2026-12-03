import type {
  FileKind,
  FileNode,
  FolderNode,
  LearningDocument,
  QuestionItem,
  SearchableTreeEntry,
  TopicTreeNode,
} from '../types/dsa';

function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function createStarterLearningDocument(topicTitle: string): LearningDocument {
  const cleanTitle = topicTitle.replace(/^\d+\.\s*/, '').trim() || 'Java DSA Topic';
  return {
    bannerTag: 'CORE THEORY DEEP DIVE',
    bannerMeta: 'JDK 21 LTS Verified',
    emoji: '☕',
    title: `${cleanTitle}: Internals & Complexity`,
    subtitle: `Core invariants, JVM memory characteristics, and canonical Java implementation patterns for ${cleanTitle}.`,
    calloutTitle: `Architectural Catch: ${cleanTitle} Tradeoffs`,
    calloutBody: `Document the critical time/space invariants, edge cases (null inputs, integer overflow, empty collections), and JVM primitive vs boxed object overhead for \`${cleanTitle}\`.`,
    sections: [
      {
        id: generateId('sec'),
        indexLabel: '01',
        heading: 'Core Pattern & Java Implementation',
        body: `Capture the primary algorithm template and amortized complexity bounds below. Keep hot paths allocation-free using primitive arrays or \`ArrayDeque\` where appropriate.`,
        codeSnippet: {
          filename: `${cleanTitle.replace(/[^a-zA-Z0-9]/g, '') || 'Solution'}.java (OpenJDK)`,
          code: `public final class Solution {
    public int solve(int[] nums) {
        if (nums == null || nums.length == 0) {
            return 0;
        }
        // Implement invariant for ${cleanTitle}
        return nums.length;
    }
}`,
        },
      },
    ],
  };
}

export function createStarterQuestions(): QuestionItem[] {
  return [
    {
      id: generateId('q'),
      title: 'Core Pattern Warmup',
      difficulty: 'Medium',
      pattern: 'Canonical Template',
      complexity: 'O(n) time · O(1) space',
      status: 'Todo',
      notes: 'Verify edge cases: empty array, single element, negative values.',
    },
  ];
}

export function createContinueFilePair(parentTitle: string): [FileNode, FileNode] {
  const learningFile: FileNode = {
    id: generateId('file'),
    kind: 'file',
    fileType: 'learning',
    name: '📄 Learning',
    starred: false,
    updatedAt: 'Just now',
    metadata: {
      status: 'In Progress',
      language: 'OpenJDK 21',
      spacedRepetition: 'Day 1 / New',
      priority: 'P1 · Core Pattern',
    },
    learning: createStarterLearningDocument(parentTitle),
  };

  const questionsFile: FileNode = {
    id: generateId('file'),
    kind: 'file',
    fileType: 'questions',
    name: '📝 Questions',
    starred: false,
    updatedAt: 'Just now',
    metadata: {
      status: 'Not Started',
      language: 'OpenJDK 21',
      spacedRepetition: 'Day 1 / New',
      priority: 'P1 · Core Pattern',
    },
    questions: createStarterQuestions(),
  };

  return [learningFile, questionsFile];
}

export function createSubtopicFolder(name = 'New Subtopic'): FolderNode {
  return {
    id: generateId('folder'),
    kind: 'folder',
    name,
    isExpanded: true,
    children: [],
  };
}

export function toggleFolderInTree(
  nodes: TopicTreeNode[],
  folderId: string
): TopicTreeNode[] {
  return nodes.map((node) => {
    if (node.kind !== 'folder') return node;
    if (node.id === folderId) {
      return { ...node, isExpanded: !node.isExpanded };
    }
    return {
      ...node,
      children: toggleFolderInTree(node.children, folderId),
    };
  });
}

export function expandAncestorsInTree(
  nodes: TopicTreeNode[],
  targetId: string
): TopicTreeNode[] {
  return nodes.map((node) => {
    if (node.kind !== 'folder') return node;
    const containsTarget = findNodeById(node.children, targetId) !== null;
    if (containsTarget) {
      return {
        ...node,
        isExpanded: true,
        children: expandAncestorsInTree(node.children, targetId),
      };
    }
    return node;
  });
}

export function addSubtopicToTree(
  nodes: TopicTreeNode[],
  targetFolderId: string | null,
  name = 'New Subtopic'
): { nodes: TopicTreeNode[]; createdFolder: FolderNode } {
  const createdFolder = createSubtopicFolder(name);

  if (targetFolderId === null) {
    return {
      nodes: [...nodes, createdFolder],
      createdFolder,
    };
  }

  const insertRecursive = (list: TopicTreeNode[]): TopicTreeNode[] =>
    list.map((node) => {
      if (node.kind !== 'folder') return node;
      if (node.id === targetFolderId) {
        return {
          ...node,
          isExpanded: true,
          children: [...node.children, createdFolder],
        };
      }
      return {
        ...node,
        children: insertRecursive(node.children),
      };
    });

  return {
    nodes: insertRecursive(nodes),
    createdFolder,
  };
}

export function addContinueFilesToTree(
  nodes: TopicTreeNode[],
  targetFolderId: string | null
): { nodes: TopicTreeNode[]; learningFile: FileNode; questionsFile: FileNode } {
  const targetFolder =
    targetFolderId === null ? null : findNodeById(nodes, targetFolderId);
  const parentTitle =
    targetFolder && targetFolder.kind === 'folder'
      ? targetFolder.name
      : 'Java DSA Topic';

  const [learningFile, questionsFile] = createContinueFilePair(parentTitle);

  if (targetFolderId === null) {
    return {
      nodes: [...nodes, learningFile, questionsFile],
      learningFile,
      questionsFile,
    };
  }

  const insertRecursive = (list: TopicTreeNode[]): TopicTreeNode[] =>
    list.map((node) => {
      if (node.kind !== 'folder') return node;
      if (node.id === targetFolderId) {
        return {
          ...node,
          isExpanded: true,
          children: [...node.children, learningFile, questionsFile],
        };
      }
      return {
        ...node,
        children: insertRecursive(node.children),
      };
    });

  return {
    nodes: insertRecursive(nodes),
    learningFile,
    questionsFile,
  };
}

export function renameNodeInTree(
  nodes: TopicTreeNode[],
  nodeId: string,
  newName: string
): TopicTreeNode[] {
  const trimmed = newName.trim();
  if (!trimmed) return nodes;

  return nodes.map((node) => {
    if (node.id === nodeId) {
      return { ...node, name: trimmed };
    }
    if (node.kind === 'folder') {
      return {
        ...node,
        children: renameNodeInTree(node.children, nodeId, trimmed),
      };
    }
    return node;
  });
}

export function deleteNodeInTree(
  nodes: TopicTreeNode[],
  nodeId: string
): TopicTreeNode[] {
  return nodes
    .filter((node) => node.id !== nodeId)
    .map((node) => {
      if (node.kind === 'folder') {
        return {
          ...node,
          children: deleteNodeInTree(node.children, nodeId),
        };
      }
      return node;
    });
}

export function updateFileInTree(
  nodes: TopicTreeNode[],
  fileId: string,
  updater: (file: FileNode) => FileNode
): TopicTreeNode[] {
  return nodes.map((node) => {
    if (node.kind === 'file' && node.id === fileId) {
      return updater(node);
    }
    if (node.kind === 'folder') {
      return {
        ...node,
        children: updateFileInTree(node.children, fileId, updater),
      };
    }
    return node;
  });
}

export function findNodeById(
  nodes: TopicTreeNode[],
  nodeId: string
): TopicTreeNode | null {
  for (const node of nodes) {
    if (node.id === nodeId) return node;
    if (node.kind === 'folder') {
      const found = findNodeById(node.children, nodeId);
      if (found) return found;
    }
  }
  return null;
}

export function findNodePath(
  nodes: TopicTreeNode[],
  targetId: string,
  acc: TopicTreeNode[] = []
): TopicTreeNode[] | null {
  for (const node of nodes) {
    const nextPath = [...acc, node];
    if (node.id === targetId) return nextPath;
    if (node.kind === 'folder') {
      const found = findNodePath(node.children, targetId, nextPath);
      if (found) return found;
    }
  }
  return null;
}

export function findSiblingFile(
  nodes: TopicTreeNode[],
  fileId: string,
  targetFileType: FileKind
): FileNode | null {
  const path = findNodePath(nodes, fileId);
  if (!path || path.length === 0) return null;

  const siblings =
    path.length === 1
      ? nodes
      : (() => {
          const parent = path[path.length - 2];
          return parent && parent.kind === 'folder' ? parent.children : [];
        })();

  for (const sibling of siblings) {
    if (sibling.kind === 'file' && sibling.fileType === targetFileType) {
      return sibling;
    }
  }
  return null;
}

export function countFilesInTree(nodes: TopicTreeNode[]): number {
  let count = 0;
  for (const node of nodes) {
    if (node.kind === 'file') {
      count += 1;
    } else {
      count += countFilesInTree(node.children);
    }
  }
  return count;
}

export function flattenSearchableNodes(
  nodes: TopicTreeNode[],
  breadcrumb: string[] = []
): SearchableTreeEntry[] {
  const entries: SearchableTreeEntry[] = [];
  for (const node of nodes) {
    entries.push({ node, breadcrumb });
    if (node.kind === 'folder') {
      entries.push(...flattenSearchableNodes(node.children, [...breadcrumb, node.name]));
    }
  }
  return entries;
}

export function findFirstFileId(nodes: TopicTreeNode[]): string | null {
  for (const node of nodes) {
    if (node.kind === 'file') return node.id;
    if (node.kind === 'folder') {
      const nested = findFirstFileId(node.children);
      if (nested) return nested;
    }
  }
  return null;
}
