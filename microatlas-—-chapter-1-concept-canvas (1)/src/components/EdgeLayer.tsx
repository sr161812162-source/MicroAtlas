import { AnimatePresence, motion } from 'motion/react';
import type { CanvasEdge, PlacedNode } from '../types/concept';
import { buildCurvedEdgePath } from '../utils/canvasMath';

interface EdgeLayerProps {
  edges: CanvasEdge[];
  nodeMap: Record<string, PlacedNode>;
  selectedNodeId: string | null;
  reducedMotion: boolean;
}

const ARROW_MARKER_DEFAULT = 'brutal-arrow-default';
const ARROW_MARKER_ACTIVE = 'brutal-arrow-active';

export function EdgeLayer({
  edges,
  nodeMap,
  selectedNodeId,
  reducedMotion,
}: EdgeLayerProps) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 overflow-visible"
      width="1"
      height="1"
      style={{ zIndex: 1 }}
    >
      <defs>
        <marker
          id={ARROW_MARKER_DEFAULT}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0.5 1 L 9 5 L 0.5 9 z" fill="#050505" />
        </marker>
        <marker
          id={ARROW_MARKER_ACTIVE}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="7.5"
          markerHeight="7.5"
          orient="auto-start-reverse"
        >
          <path d="M 0.5 1 L 9 5 L 0.5 9 z" fill="#050505" />
        </marker>
      </defs>

      <AnimatePresence>
        {edges.map((edge) => {
          const from = nodeMap[edge.fromId];
          const to = nodeMap[edge.toId];
          if (!from || !to) return null;

          const { d, mid } = buildCurvedEdgePath(from, to);
          const isHighlighted =
            selectedNodeId === edge.fromId || selectedNodeId === edge.toId;
          const labelText = edge.label ? edge.label.toUpperCase() : '';

          return (
            <g key={edge.id}>
              {/* Warm paper halo underlay so intersecting edges stay legible */}
              <motion.path
                d={d}
                fill="none"
                stroke="#FDFCF3"
                strokeWidth={isHighlighted ? 8 : 6}
                strokeLinecap="round"
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
              />

              {/* Crisp structural black Bezier line */}
              <motion.path
                d={d}
                fill="none"
                stroke="#050505"
                strokeWidth={isHighlighted ? 3 : 2}
                strokeLinecap="round"
                markerEnd={`url(#${isHighlighted ? ARROW_MARKER_ACTIVE : ARROW_MARKER_DEFAULT})`}
                initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                exit={{ pathLength: 0, opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.34, ease: [0.16, 1, 0.3, 1] }}
              />

              {labelText && isHighlighted && Math.hypot(
                from.x + from.width / 2 - (to.x + to.width / 2),
                from.y + from.height / 2 - (to.y + to.height / 2),
              ) > 360 && (
                <motion.g
                  initial={reducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.16 }}
                >
                  {/* Hard offset shadow rect behind label */}
                  <rect
                    x={mid.x - labelText.length * 3.7 - 10 + 2}
                    y={mid.y - 11 + 2}
                    width={labelText.length * 7.4 + 20}
                    height={22}
                    rx={2}
                    fill="#050505"
                  />
                  <rect
                    x={mid.x - labelText.length * 3.7 - 10}
                    y={mid.y - 11}
                    width={labelText.length * 7.4 + 20}
                    height={22}
                    rx={2}
                    fill="#FCEE64"
                    stroke="#050505"
                    strokeWidth={2}
                  />
                  <text
                    x={mid.x}
                    y={mid.y + 3.5}
                    textAnchor="middle"
                    fill="#050505"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                    fontWeight="700"
                    letterSpacing="0.04em"
                  >
                    {labelText}
                  </text>
                </motion.g>
              )}
            </g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}
