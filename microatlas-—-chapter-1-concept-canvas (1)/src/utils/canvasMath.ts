import type { PlacedNode, ViewportState } from '../types/concept';

export const MIN_SCALE = 0.18;
export const MAX_SCALE = 2.2;
export const DEFAULT_NODE_WIDTH = 290;
export const DEFAULT_NODE_HEIGHT = 200;

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, Number(scale.toFixed(4))));
}

/**
 * Computes a new viewport that keeps the canvas point under (anchorX, anchorY)
 * visually stationary while zooming from viewport.scale to nextScale.
 */
export function zoomAtPoint(
  viewport: ViewportState,
  nextScale: number,
  anchorX: number,
  anchorY: number,
): ViewportState {
  const clamped = clampScale(nextScale);
  const worldX = (anchorX - viewport.x) / viewport.scale;
  const worldY = (anchorY - viewport.y) / viewport.scale;
  return {
    x: anchorX - worldX * clamped,
    y: anchorY - worldY * clamped,
    scale: clamped,
  };
}

/**
 * Calculates the bounding box enclosing all placed nodes.
 */
export function getNodesBounds(nodes: PlacedNode[], padding = 80): Bounds | null {
  if (nodes.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const node of nodes) {
    minX = Math.min(minX, node.x);
    minY = Math.min(minY, node.y);
    maxX = Math.max(maxX, node.x + node.width);
    maxY = Math.max(maxY, node.y + node.height);
  }

  return {
    minX: minX - padding,
    minY: minY - padding,
    maxX: maxX + padding,
    maxY: maxY + padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
}

export interface ViewportInsets {
  top?: number;
  right?: number;
  bottom?: number;
  left?: number;
}

/**
 * Computes a viewport transform that cleanly fits all placed nodes inside the safe canvas area.
 */
export function fitNodesInViewport(
  nodes: PlacedNode[],
  viewportWidth: number,
  viewportHeight: number,
  paddingOrInsets: number | ViewportInsets = 96,
): ViewportState {
  const insets: Required<ViewportInsets> =
    typeof paddingOrInsets === 'number'
      ? { top: paddingOrInsets, right: paddingOrInsets, bottom: paddingOrInsets, left: paddingOrInsets }
      : {
          top: paddingOrInsets.top ?? 72,
          right: paddingOrInsets.right ?? 72,
          bottom: paddingOrInsets.bottom ?? 72,
          left: paddingOrInsets.left ?? 72,
        };

  const bounds = getNodesBounds(nodes, 0);
  if (!bounds || viewportWidth <= 0 || viewportHeight <= 0) {
    return { x: viewportWidth / 2, y: viewportHeight / 2, scale: 1 };
  }

  const availW = Math.max(viewportWidth - insets.left - insets.right, 160);
  const availH = Math.max(viewportHeight - insets.top - insets.bottom, 140);

  const scaleX = availW / Math.max(bounds.width, 1);
  const scaleY = availH / Math.max(bounds.height, 1);
  const scale = clampScale(Math.min(scaleX, scaleY, 1.0));

  const centerX = (bounds.minX + bounds.maxX) / 2;
  const centerY = (bounds.minY + bounds.maxY) / 2;
  const safeCenterX = insets.left + availW / 2;
  const safeCenterY = insets.top + availH / 2;

  return {
    x: safeCenterX - centerX * scale,
    y: safeCenterY - centerY * scale,
    scale,
  };
}

/**
 * Centers the viewport smoothly onto a single node.
 */
export function centerNodeInViewport(
  node: PlacedNode,
  viewportWidth: number,
  viewportHeight: number,
  scale = 1,
): ViewportState {
  const clamped = clampScale(scale);
  const centerX = node.x + node.width / 2;
  const centerY = node.y + node.height / 2;
  return {
    x: viewportWidth / 2 - centerX * clamped,
    y: viewportHeight / 2 - centerY * clamped,
    scale: clamped,
  };
}

/**
 * Builds a graceful cubic Bezier SVG path connecting two placed concept cards.
 * Chooses horizontal or vertical facing ports automatically based on card geometry.
 */
export function buildCurvedEdgePath(from: PlacedNode, to: PlacedNode): {
  d: string;
  start: Point;
  end: Point;
  mid: Point;
} {
  const fCx = from.x + from.width / 2;
  const fCy = from.y + from.height / 2;
  const tCx = to.x + to.width / 2;
  const tCy = to.y + to.height / 2;

  const dx = tCx - fCx;
  const dy = tCy - fCy;
  const useHorizontal = Math.abs(dx) >= Math.abs(dy) * 0.72;

  let start: Point;
  let end: Point;
  let c1: Point;
  let c2: Point;

  if (useHorizontal) {
    const goRight = dx >= 0;
    start = {
      x: goRight ? from.x + from.width : from.x,
      y: fCy,
    };
    end = {
      x: goRight ? to.x : to.x + to.width,
      y: tCy,
    };
    const curvature = Math.max(76, Math.abs(end.x - start.x) * 0.46);
    c1 = { x: start.x + (goRight ? curvature : -curvature), y: start.y };
    c2 = { x: end.x + (goRight ? -curvature : curvature), y: end.y };
  } else {
    const goDown = dy >= 0;
    start = {
      x: fCx,
      y: goDown ? from.y + from.height : from.y,
    };
    end = {
      x: tCx,
      y: goDown ? to.y : to.y + to.height,
    };
    const curvature = Math.max(68, Math.abs(end.y - start.y) * 0.45);
    c1 = { x: start.x, y: start.y + (goDown ? curvature : -curvature) };
    c2 = { x: end.x, y: end.y + (goDown ? -curvature : curvature) };
  }

  // Cubic Bezier midpoint at t = 0.5
  const mid: Point = {
    x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
    y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
  };

  const d = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
  return { d, start, end, mid };
}

function overlapsAny(
  candidate: { x: number; y: number; width: number; height: number },
  existing: PlacedNode[],
  gap = 36,
): boolean {
  for (const node of existing) {
    if (
      candidate.x < node.x + node.width + gap &&
      candidate.x + candidate.width + gap > node.x &&
      candidate.y < node.y + node.height + gap &&
      candidate.y + candidate.height + gap > node.y
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Computes spacious, non-overlapping coordinates for branching child nodes around a parent.
 */
export function computeChildPositions(
  parent: PlacedNode,
  grandparent: PlacedNode | null,
  childWidths: number[],
  existingNodes: PlacedNode[],
): Point[] {
  const count = childWidths.length;
  if (count === 0) return [];

  const horizontalGap = 176;
  const verticalSpacing = 264;
  const placed: PlacedNode[] = [...existingNodes];
  const results: Point[] = [];

  const isRoot = grandparent === null;
  let dirX = 1;
  if (!isRoot) {
    const pCx = parent.x + parent.width / 2;
    const gCx = grandparent.x + grandparent.width / 2;
    dirX = pCx >= gCx ? 1 : -1;
  }

  for (let i = 0; i < count; i++) {
    const width = childWidths[i] ?? DEFAULT_NODE_WIDTH;
    const height = DEFAULT_NODE_HEIGHT;

    let baseX: number;
    let baseY: number;

    if (isRoot && count >= 3) {
      const goRight = i % 2 === 0;
      const sideIndex = Math.floor(i / 2);
      const sideTotal = goRight ? Math.ceil(count / 2) : Math.floor(count / 2);
      const offsetY = (sideIndex - (sideTotal - 1) / 2) * (verticalSpacing + 18);
      baseX = goRight
        ? parent.x + parent.width + horizontalGap + 24
        : parent.x - horizontalGap - 24 - width;
      baseY = parent.y + parent.height / 2 - height / 2 + offsetY;
    } else {
      const offsetY = (i - (count - 1) / 2) * verticalSpacing;
      baseX =
        dirX >= 0
          ? parent.x + parent.width + horizontalGap
          : parent.x - horizontalGap - width;
      baseY = parent.y + parent.height / 2 - height / 2 + offsetY;
    }

    let candidate = { x: Math.round(baseX), y: Math.round(baseY), width, height };
    let attempts = 0;
    while (overlapsAny(candidate, placed, 36) && attempts < 24) {
      attempts++;
      const step = Math.ceil(attempts / 2) * 132;
      const sign = attempts % 2 === 1 ? 1 : -1;
      candidate = {
        x: Math.round(baseX + (attempts > 10 ? dirX * 150 : 0)),
        y: Math.round(baseY + sign * step),
        width,
        height,
      };
    }

    results.push({ x: candidate.x, y: candidate.y });
    placed.push({
      id: `__temp_${i}`,
      x: candidate.x,
      y: candidate.y,
      width,
      height,
      parentId: parent.id,
      expanded: false,
      spawnOrder: 0,
    });
  }

  return results;
}

export interface MinimapProjection {
  worldBounds: Bounds;
  scale: number;
  offsetX: number;
  offsetY: number;
  toMinimap: (wx: number, wy: number) => Point;
  toWorld: (mx: number, my: number) => Point;
  viewportRect: { x: number; y: number; width: number; height: number };
}

/**
 * Computes coordinate mapping between infinite world space and the interactive minimap box.
 */
export function buildMinimapProjection(
  nodes: PlacedNode[],
  viewport: ViewportState,
  canvasWidth: number,
  canvasHeight: number,
  mapWidth: number,
  mapHeight: number,
): MinimapProjection {
  const safeW = Math.max(canvasWidth, 1);
  const safeH = Math.max(canvasHeight, 1);

  const viewWorldMinX = -viewport.x / viewport.scale;
  const viewWorldMinY = -viewport.y / viewport.scale;
  const viewWorldMaxX = viewWorldMinX + safeW / viewport.scale;
  const viewWorldMaxY = viewWorldMinY + safeH / viewport.scale;

  const nodesBounds = getNodesBounds(nodes, 160);

  const minX = Math.min(nodesBounds?.minX ?? -400, viewWorldMinX - 80);
  const minY = Math.min(nodesBounds?.minY ?? -300, viewWorldMinY - 80);
  const maxX = Math.max(nodesBounds?.maxX ?? 400, viewWorldMaxX + 80);
  const maxY = Math.max(nodesBounds?.maxY ?? 300, viewWorldMaxY + 80);

  const worldBounds: Bounds = {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(maxX - minX, 1),
    height: Math.max(maxY - minY, 1),
  };

  const innerPad = 10;
  const scale = Math.min(
    (mapWidth - innerPad * 2) / worldBounds.width,
    (mapHeight - innerPad * 2) / worldBounds.height,
  );
  const drawnW = worldBounds.width * scale;
  const drawnH = worldBounds.height * scale;
  const offsetX = (mapWidth - drawnW) / 2 - worldBounds.minX * scale;
  const offsetY = (mapHeight - drawnH) / 2 - worldBounds.minY * scale;

  const toMinimap = (wx: number, wy: number): Point => ({
    x: wx * scale + offsetX,
    y: wy * scale + offsetY,
  });

  const toWorld = (mx: number, my: number): Point => ({
    x: (mx - offsetX) / scale,
    y: (my - offsetY) / scale,
  });

  const vpTL = toMinimap(viewWorldMinX, viewWorldMinY);
  const vpBR = toMinimap(viewWorldMaxX, viewWorldMaxY);

  return {
    worldBounds,
    scale,
    offsetX,
    offsetY,
    toMinimap,
    toWorld,
    viewportRect: {
      x: vpTL.x,
      y: vpTL.y,
      width: Math.max(vpBR.x - vpTL.x, 12),
      height: Math.max(vpBR.y - vpTL.y, 10),
    },
  };
}
