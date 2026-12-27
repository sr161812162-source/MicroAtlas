import { useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { BookOpen, ChevronRight, Minus, Plus, X } from 'lucide-react';
import { CATEGORY_STYLE, CONCEPT_MAP } from '../data/chapter1';
import type { ConceptNodeData, PlacedNode } from '../types/concept';
import type React from 'react';

interface ConceptCardProps {
  placed: PlacedNode;
  data: ConceptNodeData;
  isSelected: boolean;
  isRoot: boolean;
  connectedChildCount: number;
  ownedChildCount: number;
  reducedMotion: boolean;
  onSelect: (id: string) => void;
  onInspect: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onRemove: (id: string) => void;
  onMeasureHeight: (id: string, height: number) => void;
  onDragStart: (id: string, event: React.PointerEvent<HTMLElement>) => void;
}

export function ConceptCard({
  placed,
  data,
  isSelected,
  isRoot,
  connectedChildCount,
  ownedChildCount,
  reducedMotion,
  onSelect,
  onInspect,
  onToggleExpand,
  onRemove,
  onMeasureHeight,
  onDragStart,
}: ConceptCardProps) {
  const cardRef = useRef<HTMLElement | null>(null);
  const style = CATEGORY_STYLE[data.category];
  const totalChildren = data.childrenIds.length;
  const hasChildren = totalChildren > 0;
  const hasTable = Boolean(data.table);
  const hasSteps = Boolean(data.steps && data.steps.length > 0);
  const allChildrenShown = hasChildren && connectedChildCount >= totalChildren;
  const canCollapse = allChildrenShown && ownedChildCount > 0;

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const report = () => {
      const h = Math.round(el.offsetHeight);
      if (h > 40 && Math.abs(h - placed.height) > 2) {
        onMeasureHeight(data.id, h);
      }
    };
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [data.id, onMeasureHeight, placed.height]);

  return (
    <motion.article
      ref={cardRef}
      data-testid={`concept-card-${data.id}`}
      data-expanded={canCollapse ? 'true' : 'false'}
      initial={
        reducedMotion
          ? false
          : { opacity: 0, scale: 0.92, y: 10 }
      }
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
      }}
      exit={
        reducedMotion
          ? { opacity: 0 }
          : { opacity: 0, scale: 0.94, y: -6 }
      }
      transition={{
        duration: reducedMotion ? 0 : 0.24,
        ease: [0.16, 1, 0.3, 1],
        delay: reducedMotion ? 0 : Math.min(placed.spawnOrder * 0.04, 0.2),
      }}
      style={{
        position: 'absolute',
        left: placed.x,
        top: placed.y,
        width: placed.width,
        zIndex: isSelected ? 12 : isRoot ? 6 : 4,
      }}
      onPointerDown={(e) => {
        if ((e.target as HTMLElement).closest('button')) return;
        e.stopPropagation();
        onSelect(data.id);
        onDragStart(data.id, e);
      }}
      className={`group flex cursor-grab select-none flex-col overflow-hidden rounded-[4px] bg-white transition-[transform,box-shadow] duration-150 active:cursor-grabbing ${
        isRoot ? 'border-[3px] border-[#050505]' : 'border-2 border-[#050505]'
      } ${
        isSelected || isRoot
          ? 'shadow-[7px_7px_0_#050505]'
          : `shadow-[5px_5px_0_#050505] ${style.borderHoverClass}`
      }`}
    >
      {/* Solid saturated accent top band */}
      <div
        className="flex items-center justify-between gap-2 border-b-2 border-[#050505] px-3 py-1.5"
        style={{ backgroundColor: style.accentHex }}
      >
        <div className="font-mono-tabular flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-[#050505]">
          <span className="shrink-0">{data.section}</span>
          <span aria-hidden="true" className="shrink-0 opacity-60">
            ·
          </span>
          <span className="truncate">{data.categoryLabel}</span>
          <span aria-hidden="true" className="shrink-0 opacity-60">
            ·
          </span>
          <span className="shrink-0">{data.pageRef}</span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onRemove(data.id);
          }}
          aria-label={`Remove '${data.title}' from canvas`}
          className="flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-[#050505] bg-white text-[#050505] opacity-80 transition-colors hover:bg-[#050505] hover:text-white focus-visible:opacity-100 group-hover:opacity-100 focus-visible:outline-2 focus-visible:outline-[#050505]"
        >
          <X className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
        </button>
      </div>

      {/* White card body */}
      <div className="flex flex-1 flex-col p-3.5">
        <h3
          className={`font-display mb-1.5 font-extrabold tracking-tight text-[#050505] ${
            isRoot ? 'text-[19px] leading-snug' : 'text-[16px] leading-snug'
          }`}
        >
          {data.title}
        </h3>

        <p className="mb-3 line-clamp-3 text-[13px] font-medium leading-relaxed text-[#3D3C36]">
          {data.summary}
        </p>

        {hasChildren && !allChildrenShown && (
          <p className="font-mono-tabular mb-2 truncate text-[10.5px] font-medium text-[#57564F]">
            Next:{' '}
            {data.childrenIds
              .slice(0, 3)
              .map((cid) => CONCEPT_MAP[cid]?.title)
              .filter(Boolean)
              .join(', ')}
            {data.childrenIds.length > 3 ? ` +${data.childrenIds.length - 3}` : ''}
          </p>
        )}
      </div>

      {/* Brutalist Action Footer */}
      <div className="mt-auto flex items-center justify-between gap-2 border-t-2 border-[#050505] bg-[#FDFCF3] px-3 py-2">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onInspect(data.id);
          }}
          aria-label={`Read notes for ${data.title}`}
          className="brutal-btn inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-[3px] bg-white px-2.5 py-1 text-[11.5px] font-bold text-[#050505] hover:bg-[#FCF3C9] focus-visible:outline-2 focus-visible:outline-[#050505]"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 stroke-[2.25]" aria-hidden="true" />
          <span>{hasTable ? 'View Table' : hasSteps ? 'View Steps' : 'Read Notes'}</span>
        </button>

        {hasChildren && !allChildrenShown ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(data.id);
            }}
            aria-label={`Branch out ${data.title}`}
            aria-expanded={false}
            className="brutal-btn inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-[3px] px-2.5 py-1 text-[11.5px] font-extrabold text-[#050505] focus-visible:outline-2 focus-visible:outline-[#050505]"
            style={{ backgroundColor: style.accentHex }}
          >
            <Plus className="h-3 w-3 shrink-0 stroke-[2.75]" aria-hidden="true" />
            <span className="font-mono-tabular">
              Branch ({totalChildren - connectedChildCount})
            </span>
          </button>
        ) : canCollapse ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand(data.id);
            }}
            aria-label={`Collapse branches of ${data.title}`}
            aria-expanded={true}
            className="brutal-btn inline-flex cursor-pointer items-center gap-1 whitespace-nowrap shrink-0 rounded-[3px] bg-[#FCF3C9] px-2.5 py-1 text-[11.5px] font-extrabold text-[#050505] hover:bg-[#FCEE64] focus-visible:outline-2 focus-visible:outline-[#050505]"
          >
            <Minus className="h-3 w-3 shrink-0 stroke-[2.75]" aria-hidden="true" />
            <span>Collapse</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInspect(data.id);
            }}
            aria-label={`Open full details for ${data.title}`}
            className="inline-flex cursor-pointer items-center gap-0.5 whitespace-nowrap shrink-0 text-[11px] font-bold uppercase tracking-wide text-[#050505] underline-offset-2 hover:underline"
          >
            <span>{allChildrenShown ? `Linked (${totalChildren})` : 'Details'}</span>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
          </button>
        )}
      </div>
    </motion.article>
  );
}
