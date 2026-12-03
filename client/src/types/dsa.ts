export type TopicStatus = 'Mastered' | 'In Progress' | 'Review Due' | 'Not Started';

export type PriorityLevel =
  | 'P0 · High Frequency'
  | 'P1 · Core Pattern'
  | 'P2 · Niche';

export type FileKind = 'learning' | 'questions';

export type AddActionType = 'subtopic' | 'continue';

export type QuestionDifficulty = 'Easy' | 'Medium' | 'Hard';

export type QuestionStatus = 'Todo' | 'Attempted' | 'Solved';

export interface TopicMetadata {
  status: TopicStatus;
  language: string;
  spacedRepetition: string;
  priority: PriorityLevel;
}

export interface CodeSnippet {
  filename: string;
  code: string;
}

export interface LearningSection {
  id: string;
  indexLabel: string;
  heading: string;
  body: string;
  bullets?: string[];
  codeSnippet?: CodeSnippet;
}

export interface LearningDocument {
  bannerTag: string;
  bannerMeta: string;
  emoji: string;
  title: string;
  subtitle: string;
  calloutTitle: string;
  calloutBody: string;
  sections: LearningSection[];
}

export interface QuestionItem {
  id: string;
  number?: number;
  title: string;
  difficulty: QuestionDifficulty;
  pattern: string;
  complexity: string;
  status: QuestionStatus;
  notes: string;
  javaSolution?: CodeSnippet;
}

export interface FileNode {
  id: string;
  kind: 'file';
  fileType: FileKind;
  name: string;
  starred: boolean;
  updatedAt: string;
  metadata: TopicMetadata;
  learning?: LearningDocument;
  questions?: QuestionItem[];
}

export interface FolderNode {
  id: string;
  kind: 'folder';
  name: string;
  isExpanded: boolean;
  children: TopicTreeNode[];
}

export type TopicTreeNode = FolderNode | FileNode;

export interface SearchableTreeEntry {
  node: TopicTreeNode;
  breadcrumb: string[];
}
