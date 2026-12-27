import { useRef, useState } from 'react';
import type React from 'react';
import { ChevronDown, Map as MapIcon } from 'lucide-react';
import { CATEGORY_STYLE, CONCEPT_MAP } from '../data/chapter1';
import type { CanvasEdge, PlacedNode, ViewportState } from '../types/concept';
import { buildMinimapProjection } from '../utils/canvasMath';

interface MinimapProps {
  nodes: PlacedNode[];
  edges: CanvasEdge[];
  viewport: ViewportState;
  canvasSize: { width: number; height: number };
  selectedNodeId: string | null;
  onJumpToWorldPoint: (worldX: number, worldY: number) => void;
}

const MAP_WIDTH = 204;
const MAP_HEIGHT = 132;

export function Minimap({
  nodes,
  edges,
  viewport,
  canvasSize,
  selectedNodeId,
  onJumpToWorldPoint,
}: MinimapProps) {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const draggingRef = useRef(false);
  const svgRef = useRef<SVGSVGElement | null>(null);

  if (nodes.length === 0) return null;

  const projection = buildMinimapProjection(
    nodes,
    viewport,
    canvasSize.width,
    canvasSize.height,
    MAP_WIDTH,
    MAP_HEIGHT,
  );

  const nodeMap: Record<string, PlacedNode> = Object.fromEntries(
    nodes.map((n) => [n.id, n]),
  );

  const jumpFromPointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const mx = Math.max(0, Math.min(MAP_WIDTH, clientX - rect.left));
    const my = Math.max(0, Math.min(MAP_HEIGHT, clientY - rect.top));
    const world = projection.toWorld(mx, my);
    onJumpToWorldPoint(world.x, world.y);
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    e.preventDefault();
    e.stopPropagation();
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    jumpFromPointer(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    e.stopPropagation();
    jumpFromPointer(e.clientX, e.clientY);
  };

  const handlePointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        aria-label="Expand minimap"
        className="brutal-btn pointer-events-auto inline-flex h-10 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-[4px] bg-[#FFE600] px-3 text-xs font-extrabold uppercase tracking-wide text-[#050505] focus-visible:outline-2 focus-visible:outline-[#050505]"
      >
        <MapIcon className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
        <span className="font-mono-tabular whitespace-nowrap">
          {nodes.length} {nodes.length === 1 ? 'card' : 'cards'}
        </span>
      </button>
    );
  }

  const vp = projection.viewportRect;

  return (
    <div
      data-testid="minimap"
      className="pointer-events-auto shrink-0 flex flex-col overflow-hidden rounded-[4px] border-2 border-[#050505] bg-white shadow-[5px_5px_0_#050505]"
    >
      <div className="flex items-center justify-between gap-2 whitespace-nowrap border-b-2 border-[#050505] bg-[#050505] px-2.5 py-1.5">
        <div className="font-mono-tabular flex items-center gap-1.5 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-white">
          <span>Minimap</span>
          <span aria-hidden="true" className="text-[#FCEE64]">
            ·
          </span>
          <span className="text-[#FCEE64]">
            {nodes.length} {nodes.length === 1 ? 'card' : 'cards'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed(true)}
          aria-label="Collapse minimap"
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-white/40 text-white transition-colors hover:border-[#FCEE64] hover:bg-[#FCEE64] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-[#FCEE64]"
        >
          <ChevronDown className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>

      <svg
        ref={svgRef}
        role="application"
        aria-label="Interactive concept web minimap. Click or drag to navigate."
        width={MAP_WIDTH}
        height={MAP_HEIGHT}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="block cursor-crosshair bg-[#FCF3C9] touch-none"
      >
        {/* Crisp black edge lines */}
        {edges.map((edge) => {
          const from = nodeMap[edge.fromId];
          const to = nodeMap[edge.toId];
          if (!from || !to) return null;
          const p1 = projection.toMinimap(from.x + from.width / 2, from.y + from.height / 2);
          const p2 = projection.toMinimap(to.x + to.width / 2, to.y + to.height / 2);
          return (
            <line
              key={edge.id}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke="#050505"
              strokeOpacity={0.55}
              strokeWidth={1.1}
            />
          );
        })}

        {/* Scaled node rectangles */}
        {nodes.map((node) => {
          const data = CONCEPT_MAP[node.id];
          if (!data) return null;
          const tl = projection.toMinimap(node.x, node.y);
          const w = Math.max(node.width * projection.scale, 6);
          const h = Math.max(node.height * projection.scale, 4);
          const color = CATEGORY_STYLE[data.category].minimapHex;
          const isSelected = selectedNodeId === node.id;

          return (
            <rect
              key={node.id}
              x={tl.x}
              y={tl.y}
              width={w}
              height={h}
              rx={1}
              fill={color}
              stroke="#050505"
              strokeWidth={isSelected ? 1.6 : 1}
            />
          );
        })}

        {/* Active viewport frame */}
        <rect
          x={vp.x}
          y={vp.y}
          width={vp.width}
          height={vp.height}
          rx={1}
          fill="#050505"
          fillOpacity={0.07}
          stroke="#050505"
          strokeWidth={1.75}
          strokeDasharray="4 2"
        />
      </svg>
    </div>
  );
}
