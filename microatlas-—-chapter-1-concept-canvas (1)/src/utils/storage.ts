import type { CanvasEdge, PlacedNode, ViewportState } from '../types/concept';

const STORAGE_KEY = 'microatlas_ch1_state_v1';

export interface PersistedAtlasState {
  nodes: PlacedNode[];
  edges: CanvasEdge[];
  viewport: ViewportState;
  lastQuery: string;
}

export function loadAtlasState(): PersistedAtlasState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedAtlasState>;
    if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges) || !parsed.viewport) {
      return null;
    }
    return {
      nodes: parsed.nodes,
      edges: parsed.edges,
      viewport: parsed.viewport,
      lastQuery: typeof parsed.lastQuery === 'string' ? parsed.lastQuery : '',
    };
  } catch {
    return null;
  }
}

export function saveAtlasState(state: PersistedAtlasState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function clearAtlasState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
