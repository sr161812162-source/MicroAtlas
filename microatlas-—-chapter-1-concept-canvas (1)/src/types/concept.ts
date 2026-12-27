export type ConceptCategory =
  | 'core'
  | 'categories'
  | 'environment'
  | 'beneficial'
  | 'adverse'
  | 'reference';

export interface TableBlock {
  caption: string;
  headers: string[];
  rows: string[][];
  footnote?: string;
}

export interface StepItem {
  step: string;
  title: string;
  detail: string;
  temp?: string;
}

export interface ConceptNodeData {
  id: string;
  title: string;
  section: string;
  pageRef: string;
  category: ConceptCategory;
  categoryLabel: string;
  summary: string;
  keyPoints: string[];
  examples?: string[];
  extraKnowledge?: {
    title: string;
    body: string;
  };
  table?: TableBlock;
  steps?: StepItem[];
  assignment?: {
    label: string;
    prompt: string;
  };
  keywords: string[];
  childrenIds: string[];
  parentHints?: { targetId: string; relation: string }[];
  defaultWidth?: number;
}

export interface PlacedNode {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  parentId: string | null;
  relationLabel?: string;
  expanded: boolean;
  spawnOrder: number;
}

export interface CanvasEdge {
  id: string;
  fromId: string;
  toId: string;
  label?: string;
  category: ConceptCategory;
}

export interface ViewportState {
  x: number;
  y: number;
  scale: number;
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef: string;
  sinhala: string;
  tamil: string;
  linkedNodeId: string;
}

export interface QuizQuestion {
  id: string;
  type: 'mcq' | 'tf';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  pageRef: string;
  linkedNodeId: string;
}

export type ReferenceTab = 'index' | 'table11' | 'table12' | 'glossary' | 'quiz';

export interface SearchResult {
  matches: Array<{
    node: ConceptNodeData;
    score: number;
    reason: string;
  }>;
  outOfScopeTopic: string | null;
}
