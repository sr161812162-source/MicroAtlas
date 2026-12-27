/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type React from 'react';
import { AnimatePresence, MotionConfig, useReducedMotion } from 'motion/react';
import { TopBar } from './components/TopBar';
import { QueryComposer } from './components/QueryComposer';
import { ConceptCard } from './components/ConceptCard';
import { EdgeLayer } from './components/EdgeLayer';
import { ZoomControls } from './components/ZoomControls';
import { Minimap } from './components/Minimap';
import { InspectorDrawer } from './components/InspectorDrawer';
import { ReferenceDrawer } from './components/ReferenceDrawer';
import { CHAPTER_META, CONCEPT_MAP } from './data/chapter1';
import type {
  CanvasEdge,
  ConceptNodeData,
  PlacedNode,
  ReferenceTab,
  ViewportState,
} from './types/concept';
import {
  centerNodeInViewport,
  computeChildPositions,
  DEFAULT_NODE_HEIGHT,
  DEFAULT_NODE_WIDTH,
  fitNodesInViewport,
  zoomAtPoint,
} from './utils/canvasMath';
import { clearAtlasState, loadAtlasState, saveAtlasState } from './utils/storage';

const INITIAL_VIEWPORT: ViewportState = { x: 0, y: 0, scale: 1 };

function makeRootCard(node: ConceptNodeData, width: number, height: number): {
  nodes: PlacedNode[];
  edges: CanvasEdge[];
  viewport: ViewportState;
} {
  const cardW = node.defaultWidth ?? 316;
  const placed: PlacedNode = {
    id: node.id,
    x: -cardW / 2,
    y: -DEFAULT_NODE_HEIGHT / 2,
    width: cardW,
    height: DEFAULT_NODE_HEIGHT,
    parentId: null,
    expanded: false,
    spawnOrder: 0,
  };
  return {
    nodes: [placed],
    edges: [],
    viewport: centerNodeInViewport(placed, width, height, 1),
  };
}

export default function App() {
  const reducedMotion = Boolean(useReducedMotion());
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [canvasSize, setCanvasSize] = useState({ width: 1280, height: 780 });

  const [nodes, setNodes] = useState<PlacedNode[]>([]);
  const [edges, setEdges] = useState<CanvasEdge[]>([]);
  const [viewport, setViewport] = useState<ViewportState>(INITIAL_VIEWPORT);
  const [smoothCamera, setSmoothCamera] = useState(false);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [inspectedNodeId, setInspectedNodeId] = useState<string | null>(null);
  const [activeRefTab, setActiveRefTab] = useState<ReferenceTab | null>(null);
  const [queryBarOpen, setQueryBarOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Refs for low-latency pointer dragging
  const panDragRef = useRef<{
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startVpX: number;
    startVpY: number;
  } | null>(null);

  const nodeDragRef = useRef<{
    nodeId: string;
    pointerId: number;
    startClientX: number;
    startClientY: number;
    startNodeX: number;
    startNodeY: number;
  } | null>(null);

  const [isPanning, setIsPanning] = useState(false);

  // Track canvas dimensions with ResizeObserver
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      setCanvasSize({
        width: Math.max(rect.width, 320),
        height: Math.max(rect.height, 320),
      });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hydrate from ?autostart=1 or localStorage once on boot
  useEffect(() => {
    const el = containerRef.current;
    const rect = el?.getBoundingClientRect();
    const w = rect && rect.width > 0 ? rect.width : window.innerWidth;
    const h = rect && rect.height > 0 ? rect.height : Math.max(window.innerHeight - 64, 320);

    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      const rootData = CONCEPT_MAP['ch1-root'];
      const seeded = makeRootCard(rootData, w, h);
      setNodes(seeded.nodes);
      setEdges(seeded.edges);
      setViewport(seeded.viewport);
      setSelectedNodeId(rootData.id);
      setHydrated(true);
      return;
    }

    const saved = loadAtlasState();
    if (saved && saved.nodes.length > 0) {
      const validNodes = saved.nodes.filter((n) => Boolean(CONCEPT_MAP[n.id]));
      const validIds = new Set(validNodes.map((n) => n.id));
      const validEdges = saved.edges.filter(
        (e) => validIds.has(e.fromId) && validIds.has(e.toId),
      );
      if (validNodes.length > 0) {
        setNodes(validNodes);
        setEdges(validEdges);
        setViewport(saved.viewport);
      }
    }
    setHydrated(true);
  }, []);

  // Save state to localStorage
  useEffect(() => {
    if (!hydrated) return;
    if (nodes.length === 0) {
      clearAtlasState();
      return;
    }
    saveAtlasState({
      nodes,
      edges,
      viewport,
      lastQuery: selectedNodeId ?? '',
    });
  }, [hydrated, nodes, edges, viewport, selectedNodeId]);

  const nodeMap = useMemo(() => {
    const map: Record<string, PlacedNode> = {};
    for (const n of nodes) map[n.id] = n;
    return map;
  }, [nodes]);

  const connectedChildCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of nodes) {
      const data = CONCEPT_MAP[n.id];
      if (!data) continue;
      counts[n.id] = data.childrenIds.filter((cid) => Boolean(nodeMap[cid])).length;
    }
    return counts;
  }, [nodes, nodeMap]);

  const ownedChildCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const n of nodes) {
      const data = CONCEPT_MAP[n.id];
      if (!data) continue;
      counts[n.id] = data.childrenIds.filter((cid) => nodeMap[cid]?.parentId === n.id).length;
    }
    return counts;
  }, [nodes, nodeMap]);

  const getFitInsets = useCallback(
    () =>
      canvasSize.width < 768
        ? { top: 44, right: 24, bottom: 92, left: 24 }
        : { top: 68, right: inspectedNodeId ? 452 : 68, bottom: 212, left: 68 },
    [canvasSize.width, inspectedNodeId],
  );

  const handleMeasureHeight = useCallback((id: string, height: number) => {
    setNodes((prev) =>
      prev.map((n) => (n.id === id && Math.abs(n.height - height) > 2 ? { ...n, height } : n)),
    );
  }, []);

  const applySmoothViewport = useCallback((next: ViewportState) => {
    setSmoothCamera(true);
    setViewport(next);
  }, []);

  // Handle initial query or adding a concept card from floating query / reference drawer
  const handleSpawnOrFocusConcept = useCallback(
    (concept: ConceptNodeData) => {
      setQueryBarOpen(false);

      const existing = nodeMap[concept.id];
      if (existing) {
        setSelectedNodeId(concept.id);
        applySmoothViewport(
          centerNodeInViewport(existing, canvasSize.width, canvasSize.height, Math.max(viewport.scale, 0.92)),
        );
        return;
      }

      if (nodes.length === 0) {
        const seeded = makeRootCard(concept, canvasSize.width, canvasSize.height);
        setNodes(seeded.nodes);
        setEdges(seeded.edges);
        setSelectedNodeId(concept.id);
        applySmoothViewport(seeded.viewport);
        return;
      }

      // Attach to an existing parent hint on canvas, or center near current viewport
      const parentHint = concept.parentHints?.find((h) => Boolean(nodeMap[h.targetId]));
      const parentNode = parentHint ? nodeMap[parentHint.targetId] : null;
      const width = concept.defaultWidth ?? DEFAULT_NODE_WIDTH;

      let pos = { x: 0, y: 0 };
      if (parentNode) {
        const grandparent = parentNode.parentId ? nodeMap[parentNode.parentId] ?? null : null;
        const [computed] = computeChildPositions(parentNode, grandparent, [width], nodes);
        pos = computed;
      } else {
        const worldCenterX = (canvasSize.width / 2 - viewport.x) / viewport.scale;
        const worldCenterY = (canvasSize.height / 2 - viewport.y) / viewport.scale;
        pos = {
          x: Math.round(worldCenterX - width / 2 + (nodes.length % 3 - 1) * 40),
          y: Math.round(worldCenterY - DEFAULT_NODE_HEIGHT / 2 + (nodes.length % 2 === 0 ? 18 : -18)),
        };
      }

      const newNode: PlacedNode = {
        id: concept.id,
        x: pos.x,
        y: pos.y,
        width,
        height: DEFAULT_NODE_HEIGHT,
        parentId: parentNode ? parentNode.id : null,
        relationLabel: parentHint?.relation,
        expanded: false,
        spawnOrder: 0,
      };

      const nextNodes = [...nodes, newNode];
      const nextEdges = [...edges];
      if (parentNode) {
        const edgeId = `${parentNode.id}->${newNode.id}`;
        if (!nextEdges.some((e) => e.id === edgeId)) {
          nextEdges.push({
            id: edgeId,
            fromId: parentNode.id,
            toId: newNode.id,
            label: parentHint?.relation,
            category: concept.category,
          });
        }
      }

      setNodes(nextNodes);
      setEdges(nextEdges);
      setSelectedNodeId(concept.id);
      applySmoothViewport(
        centerNodeInViewport(newNode, canvasSize.width, canvasSize.height, Math.max(viewport.scale, 0.88)),
      );
    },
    [applySmoothViewport, canvasSize.height, canvasSize.width, edges, nodeMap, nodes, viewport.scale, viewport.x, viewport.y],
  );

  // Branch outward or collapse children of a card
  const handleToggleExpand = useCallback(
    (parentId: string) => {
      const parentNode = nodeMap[parentId];
      const parentData = CONCEPT_MAP[parentId];
      if (!parentNode || !parentData || parentData.childrenIds.length === 0) return;

      const missingChildIds = parentData.childrenIds.filter((cid) => !nodeMap[cid]);

      // Collapse descendants whose primary parent is this card
      if (missingChildIds.length === 0) {
        const toRemove = new Set<string>();
        const queue = parentData.childrenIds.filter(
          (cid) => nodeMap[cid]?.parentId === parentId,
        );
        while (queue.length > 0) {
          const curr = queue.shift()!;
          if (toRemove.has(curr)) continue;
          toRemove.add(curr);
          const currData = CONCEPT_MAP[curr];
          if (currData) {
            for (const sub of currData.childrenIds) {
              if (nodeMap[sub]?.parentId === curr) {
                queue.push(sub);
              }
            }
          }
        }

        if (toRemove.size === 0) return;
        setNodes((prev) =>
          prev
            .filter((n) => !toRemove.has(n.id))
            .map((n) => (n.id === parentId ? { ...n, expanded: false } : n)),
        );
        setEdges((prev) =>
          prev.filter((e) => !toRemove.has(e.fromId) && !toRemove.has(e.toId)),
        );
        if (inspectedNodeId && toRemove.has(inspectedNodeId)) {
          setInspectedNodeId(null);
        }
        return;
      }

      // Compute non-overlapping positions for missing children
      const childWidths = missingChildIds.map(
        (cid) => CONCEPT_MAP[cid]?.defaultWidth ?? DEFAULT_NODE_WIDTH,
      );
      const grandparent = parentNode.parentId ? nodeMap[parentNode.parentId] ?? null : null;
      const positions = computeChildPositions(parentNode, grandparent, childWidths, nodes);

      const addedNodes: PlacedNode[] = [];
      const addedEdges: CanvasEdge[] = [];

      missingChildIds.forEach((cid, idx) => {
        const childData = CONCEPT_MAP[cid];
        if (!childData) return;
        const relation = childData.parentHints?.find((h) => h.targetId === parentId)?.relation;
        addedNodes.push({
          id: cid,
          x: positions[idx].x,
          y: positions[idx].y,
          width: childWidths[idx],
          height: DEFAULT_NODE_HEIGHT,
          parentId,
          relationLabel: relation,
          expanded: false,
          spawnOrder: idx + 1,
        });
        addedEdges.push({
          id: `${parentId}->${cid}`,
          fromId: parentId,
          toId: cid,
          label: relation,
          category: childData.category,
        });
      });

      // Also link any already-existing child that didn't yet have an edge from this parent
      for (const cid of parentData.childrenIds) {
        if (nodeMap[cid]) {
          const edgeId = `${parentId}->${cid}`;
          if (!edges.some((e) => e.id === edgeId) && !addedEdges.some((e) => e.id === edgeId)) {
            const childData = CONCEPT_MAP[cid];
            addedEdges.push({
              id: edgeId,
              fromId: parentId,
              toId: cid,
              label: childData?.parentHints?.find((h) => h.targetId === parentId)?.relation,
              category: childData?.category ?? parentData.category,
            });
          }
        }
      }

      const nextNodes = [
        ...nodes.map((n) => (n.id === parentId ? { ...n, expanded: true } : n)),
        ...addedNodes,
      ];
      setNodes(nextNodes);
      setEdges((prev) => [...prev, ...addedEdges]);
      setSelectedNodeId(parentId);

      // Fit gracefully inside HUD-safe area when expanding first root layer or wide web
      if (nodes.length <= 2 || nextNodes.length <= 7) {
        applySmoothViewport(
          fitNodesInViewport(nextNodes, canvasSize.width, canvasSize.height, getFitInsets()),
        );
      } else {
        const focusGroup = [parentNode, ...addedNodes];
        applySmoothViewport(
          fitNodesInViewport(focusGroup, canvasSize.width, canvasSize.height, getFitInsets()),
        );
      }
    },
    [applySmoothViewport, canvasSize.height, canvasSize.width, edges, getFitInsets, inspectedNodeId, nodeMap, nodes],
  );

  const handleRemoveNode = useCallback(
    (nodeId: string) => {
      setNodes((prev) => prev.filter((n) => n.id !== nodeId));
      setEdges((prev) => prev.filter((e) => e.fromId !== nodeId && e.toId !== nodeId));
      if (selectedNodeId === nodeId) setSelectedNodeId(null);
      if (inspectedNodeId === nodeId) setInspectedNodeId(null);
    },
    [inspectedNodeId, selectedNodeId],
  );

  const handleClearCanvas = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setInspectedNodeId(null);
    setQueryBarOpen(false);
    setSmoothCamera(false);
    setViewport(INITIAL_VIEWPORT);
    clearAtlasState();
  }, []);

  const handleFitView = useCallback(() => {
    if (nodes.length === 0) return;
    applySmoothViewport(
      fitNodesInViewport(nodes, canvasSize.width, canvasSize.height, getFitInsets()),
    );
  }, [applySmoothViewport, canvasSize.height, canvasSize.width, getFitInsets, nodes]);

  const handleZoomByFactor = useCallback(
    (factor: number) => {
      setSmoothCamera(true);
      setViewport((vp) =>
        zoomAtPoint(vp, vp.scale * factor, canvasSize.width / 2, canvasSize.height / 2),
      );
    },
    [canvasSize.height, canvasSize.width],
  );

  const handleResetZoom = useCallback(() => {
    setSmoothCamera(true);
    setViewport((vp) =>
      zoomAtPoint(vp, 1, canvasSize.width / 2, canvasSize.height / 2),
    );
  }, [canvasSize.height, canvasSize.width]);

  const handleJumpToWorldPoint = useCallback(
    (worldX: number, worldY: number) => {
      setSmoothCamera(false);
      setViewport((vp) => ({
        ...vp,
        x: canvasSize.width / 2 - worldX * vp.scale,
        y: canvasSize.height / 2 - worldY * vp.scale,
      }));
    },
    [canvasSize.height, canvasSize.width],
  );

  // Wheel zoom toward cursor
  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    if (nodes.length === 0) return;
    if ((e.target as HTMLElement).closest('.atlas-scroll')) return;
    e.preventDefault();
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const anchorX = e.clientX - rect.left;
    const anchorY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;
    setSmoothCamera(false);
    setViewport((vp) => zoomAtPoint(vp, vp.scale * factor, anchorX, anchorY));
  }, [nodes.length]);

  // Canvas panning pointer handlers
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || nodes.length === 0) return;
    if ((e.target as HTMLElement).closest('article, button, input, aside, [data-testid="minimap"], [role="toolbar"]')) {
      return;
    }
    setSmoothCamera(false);
    setSelectedNodeId(null);
    panDragRef.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startVpX: viewport.x,
      startVpY: viewport.y,
    };
    setIsPanning(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (nodeDragRef.current && e.pointerId === nodeDragRef.current.pointerId) {
      const drag = nodeDragRef.current;
      const dx = (e.clientX - drag.startClientX) / viewport.scale;
      const dy = (e.clientY - drag.startClientY) / viewport.scale;
      setNodes((prev) =>
        prev.map((n) =>
          n.id === drag.nodeId
            ? { ...n, x: Math.round(drag.startNodeX + dx), y: Math.round(drag.startNodeY + dy) }
            : n,
        ),
      );
      return;
    }

    if (panDragRef.current && e.pointerId === panDragRef.current.pointerId) {
      const drag = panDragRef.current;
      setViewport((vp) => ({
        ...vp,
        x: drag.startVpX + (e.clientX - drag.startClientX),
        y: drag.startVpY + (e.clientY - drag.startClientY),
      }));
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (nodeDragRef.current && e.pointerId === nodeDragRef.current.pointerId) {
      nodeDragRef.current = null;
    }
    if (panDragRef.current && e.pointerId === panDragRef.current.pointerId) {
      panDragRef.current = null;
      setIsPanning(false);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    }
  };

  const handleNodeDragStart = useCallback(
    (nodeId: string, e: React.PointerEvent<HTMLElement>) => {
      const node = nodeMap[nodeId];
      if (!node) return;
      nodeDragRef.current = {
        nodeId,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startNodeX: node.x,
        startNodeY: node.y,
      };
      containerRef.current?.setPointerCapture(e.pointerId);
    },
    [nodeMap],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA';

      if (e.key === 'Escape') {
        setQueryBarOpen(false);
        setInspectedNodeId(null);
        setActiveRefTab(null);
        return;
      }

      if (inInput) return;

      if (e.key === '/') {
        e.preventDefault();
        if (nodes.length > 0) setQueryBarOpen(true);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomByFactor(1.18);
      } else if (e.key === '-') {
        e.preventDefault();
        handleZoomByFactor(0.85);
      } else if (e.key === '0' && nodes.length > 0) {
        e.preventDefault();
        handleFitView();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleFitView, handleZoomByFactor, nodes.length]);

  const dotSpacing = Math.max(18, Math.min(48, 28 * viewport.scale));
  const inspectedData = inspectedNodeId ? CONCEPT_MAP[inspectedNodeId] ?? null : null;

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="flex h-full w-full flex-col overflow-hidden bg-[var(--color-canvas)]"
        data-node-count={nodes.length}
        data-zoom-percent={Math.round(viewport.scale * 100)}
      >
        <TopBar
          activeRefTab={activeRefTab}
          onOpenRefTab={(tab) => setActiveRefTab((prev) => (prev === tab ? null : tab))}
          onOpenQueryBar={() => {
            if (nodes.length === 0) {
              document.getElementById('start-concept-query')?.focus();
            } else {
              setQueryBarOpen((prev) => !prev);
            }
          }}
          onResetToHome={handleClearCanvas}
        />

        {/* Infinite Spatial Canvas Viewport */}
        <main
          ref={containerRef}
          data-testid="spatial-canvas"
          onWheel={handleWheel}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handleCanvasPointerMove}
          onPointerUp={handleCanvasPointerUp}
          onPointerCancel={handleCanvasPointerUp}
          className={`relative flex-1 overflow-hidden touch-none ${
            nodes.length > 0
              ? isPanning
                ? 'cursor-grabbing'
                : 'cursor-grab'
              : 'cursor-default'
          }`}
          style={{
            backgroundImage:
              'radial-gradient(rgba(5, 5, 5, 0.16) 1.25px, transparent 1.25px)',
            backgroundSize: `${dotSpacing}px ${dotSpacing}px`,
            backgroundPosition: `${viewport.x % dotSpacing}px ${viewport.y % dotSpacing}px`,
          }}
        >
          {/* Transformed World Layer */}
          <div
            data-testid="canvas-world"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: 1,
              height: 1,
              transformOrigin: '0 0',
              transform: `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.scale})`,
              transition:
                smoothCamera && !reducedMotion
                  ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)'
                  : 'none',
            }}
          >
            <EdgeLayer
              edges={edges}
              nodeMap={nodeMap}
              selectedNodeId={selectedNodeId}
              reducedMotion={reducedMotion}
            />

            <AnimatePresence>
              {nodes.map((placed) => {
                const data = CONCEPT_MAP[placed.id];
                if (!data) return null;
                return (
                  <ConceptCard
                    key={placed.id}
                    placed={placed}
                    data={data}
                    isSelected={selectedNodeId === placed.id}
                    isRoot={placed.parentId === null}
                    connectedChildCount={connectedChildCounts[placed.id] ?? 0}
                    ownedChildCount={ownedChildCounts[placed.id] ?? 0}
                    reducedMotion={reducedMotion}
                    onSelect={setSelectedNodeId}
                    onInspect={(id) => {
                      setSelectedNodeId(id);
                      setInspectedNodeId(id);
                    }}
                    onToggleExpand={handleToggleExpand}
                    onRemove={handleRemoveNode}
                    onMeasureHeight={handleMeasureHeight}
                    onDragStart={handleNodeDragStart}
                  />
                );
              })}
            </AnimatePresence>
          </div>

          {/* Empty State: Centered Query Composer on Infinite Dot Grid */}
          {hydrated && nodes.length === 0 && (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-y-auto py-8">
              <QueryComposer
                mode="empty"
                onSelectConcept={(node) => handleSpawnOrFocusConcept(node)}
              />
            </div>
          )}

          {/* Floating Query Bar when cards already exist */}
          <AnimatePresence>
            {nodes.length > 0 && queryBarOpen && (
              <div className="pointer-events-none absolute top-4 right-4 left-4 z-30 flex justify-center">
                <QueryComposer
                  mode="floating"
                  onSelectConcept={(node) => handleSpawnOrFocusConcept(node)}
                  onClose={() => setQueryBarOpen(false)}
                />
              </div>
            )}
          </AnimatePresence>

          {/* Chapter grounding caption in top-left when exploring */}
          {nodes.length > 0 && (
            <div className="pointer-events-none select-none absolute top-4 left-4 z-10 hidden sm:block">
              <div className="brutal-box-sm select-none rounded-[4px] bg-[#FCEE64] px-3 py-1.5 font-mono-tabular text-[11px] font-bold uppercase tracking-wide text-[#050505]">
                <span>Ch. {CHAPTER_META.number}: {CHAPTER_META.title}</span>
                <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
                <span>pp. 1–15</span>
                <span aria-hidden="true" className="mx-1.5 opacity-60">·</span>
                <span>Drag to pan · Scroll to zoom</span>
              </div>
            </div>
          )}

          {/* Bottom HUD: Zoom Controls & Interactive Minimap */}
          {nodes.length > 0 && (
            <div
              className={`pointer-events-none fixed right-4 bottom-4 left-4 z-20 flex flex-wrap-reverse items-end justify-between gap-2.5 transition-[right] duration-300 ${
                inspectedData ? 'md:right-[436px]' : 'md:right-4'
              }`}
            >
              <ZoomControls
                scale={viewport.scale}
                nodeCount={nodes.length}
                onZoomIn={() => handleZoomByFactor(1.22)}
                onZoomOut={() => handleZoomByFactor(0.82)}
                onResetZoom={handleResetZoom}
                onFitView={handleFitView}
                onClearCanvas={handleClearCanvas}
              />

              <Minimap
                nodes={nodes}
                edges={edges}
                viewport={viewport}
                canvasSize={canvasSize}
                selectedNodeId={selectedNodeId}
                onJumpToWorldPoint={handleJumpToWorldPoint}
              />
            </div>
          )}
        </main>

        {/* Inspector Drawer (Card Details / Tables / Activity 1.1) */}
        <InspectorDrawer
          node={inspectedData}
          connectedChildCount={inspectedData ? connectedChildCounts[inspectedData.id] ?? 0 : 0}
          onClose={() => setInspectedNodeId(null)}
          onBranchOut={(id) => handleToggleExpand(id)}
          onJumpToConcept={(id) => {
            const target = CONCEPT_MAP[id];
            if (!target) return;
            handleSpawnOrFocusConcept(target);
            setInspectedNodeId(id);
          }}
          onFocusNode={(id) => {
            const placed = nodeMap[id];
            if (!placed) return;
            applySmoothViewport(centerNodeInViewport(placed, canvasSize.width, canvasSize.height, 1));
          }}
        />

        {/* Chapter 1 Reference Drawer */}
        <ReferenceDrawer
          activeTab={activeRefTab}
          onChangeTab={setActiveRefTab}
          onClose={() => setActiveRefTab(null)}
          onOpenNodeOnCanvas={(nodeId) => {
            const target = CONCEPT_MAP[nodeId];
            if (!target) return;
            setActiveRefTab(null);
            handleSpawnOrFocusConcept(target);
            setInspectedNodeId(nodeId);
          }}
        />
      </div>
    </MotionConfig>
  );
}
