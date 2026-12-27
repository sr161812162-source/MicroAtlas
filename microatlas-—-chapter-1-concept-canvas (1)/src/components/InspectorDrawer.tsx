import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Crosshair, Plus, X } from 'lucide-react';
import { CATEGORY_STYLE, CONCEPT_MAP } from '../data/chapter1';
import type { ConceptNodeData } from '../types/concept';

interface InspectorDrawerProps {
  node: ConceptNodeData | null;
  connectedChildCount: number;
  onClose: () => void;
  onBranchOut: (id: string) => void;
  onJumpToConcept: (id: string) => void;
  onFocusNode: (id: string) => void;
}

export function InspectorDrawer({
  node,
  connectedChildCount,
  onClose,
  onBranchOut,
  onJumpToConcept,
  onFocusNode,
}: InspectorDrawerProps) {
  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          key="inspector"
          role="dialog"
          aria-modal="false"
          aria-label={`Textbook notes for ${node.title}`}
          initial={{ x: '100%', opacity: 0.96 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0.96 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed right-0 bottom-0 left-0 z-40 flex max-h-[80vh] w-full flex-col border-t-[3px] border-[#050505] bg-[#FDFCF3] shadow-[0_-6px_0_#050505] md:top-16 md:bottom-0 md:left-auto md:max-h-none md:w-[420px] md:border-t-0 md:border-l-[3px] md:shadow-[-6px_0_0_#050505]"
        >
          {/* Saturated category header band */}
          <div
            className="flex items-start justify-between gap-3 border-b-[3px] border-[#050505] px-5 py-4"
            style={{ backgroundColor: CATEGORY_STYLE[node.category].accentHex }}
          >
            <div className="min-w-0">
              <div className="font-mono-tabular mb-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#050505]">
                <span>{node.section}</span>
                <span aria-hidden="true" className="opacity-60">
                  ·
                </span>
                <span>{node.categoryLabel}</span>
                <span aria-hidden="true" className="opacity-60">
                  ·
                </span>
                <span>{node.pageRef}</span>
              </div>
              <h2 className="font-display text-xl font-black leading-snug tracking-tight text-[#050505]">
                {node.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close notes panel"
              className="brutal-btn flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[3px] bg-white text-[#050505] hover:bg-[#050505] hover:text-white focus-visible:outline-2 focus-visible:outline-[#050505]"
            >
              <X className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>

          {/* Scrollable content */}
          <div className="atlas-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <p className="text-[15px] font-medium leading-relaxed text-[#050505]">
              {node.summary}
            </p>

            {/* Action buttons */}
            <div className="flex flex-wrap items-center gap-2.5">
              {node.childrenIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => onBranchOut(node.id)}
                  className="brutal-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-[#FFE600] px-3.5 py-2 text-xs font-extrabold uppercase tracking-wide text-[#050505]"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                  <span>
                    {connectedChildCount >= node.childrenIds.length
                      ? 'All branches shown'
                      : `Branch outward (${node.childrenIds.length - connectedChildCount} more)`}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onFocusNode(node.id)}
                className="brutal-btn inline-flex cursor-pointer items-center gap-1.5 rounded-[4px] bg-white px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-[#050505] hover:bg-[#FCF3C9]"
              >
                <Crosshair className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
                <span>Center Card</span>
              </button>
            </div>

            {/* Key Facts */}
            <section aria-labelledby="inspector-facts" className="border-t-2 border-[#050505] pt-4">
              <h3
                id="inspector-facts"
                className="font-mono-tabular mb-3 text-[11px] font-bold uppercase tracking-wider text-[#57564F]"
              >
                Key Points from Chapter 1
              </h3>
              <ul className="space-y-2.5 text-[14px] font-medium leading-relaxed text-[#050505]">
                {node.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-2 w-2 shrink-0 border border-[#050505] bg-[#FCEE64]"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>

            {/* Examples */}
            {node.examples && node.examples.length > 0 && (
              <section className="border-t-2 border-[#050505] pt-4">
                <h3 className="font-mono-tabular mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#57564F]">
                  Textbook Examples
                </h3>
                <ul className="space-y-2 text-[13.5px] font-medium text-[#050505]">
                  {node.examples.map((ex, i) => (
                    <li
                      key={i}
                      className="rounded-[3px] border-2 border-[#050505] bg-white px-3 py-1.5 shadow-[2px_2px_0_#050505]"
                    >
                      {ex}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Activity 1.1 Timeline Steps */}
            {node.steps && node.steps.length > 0 && (
              <section className="border-t-2 border-[#050505] pt-4">
                <h3 className="font-mono-tabular mb-3 text-[11px] font-bold uppercase tracking-wider text-[#57564F]">
                  Procedure Steps (pp. 8–9)
                </h3>
                <ol className="space-y-2.5">
                  {node.steps.map((s) => (
                    <li
                      key={s.step}
                      className="brutal-box-sm rounded-[4px] bg-white p-3"
                    >
                      <div className="mb-1.5 flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-extrabold text-[#050505]">
                          Step {s.step} · {s.title}
                        </span>
                        {s.temp && (
                          <span className="font-mono-tabular shrink-0 rounded-[2px] border border-[#050505] bg-[#FFE600] px-1.5 py-0.5 text-[10.5px] font-bold text-[#050505]">
                            {s.temp}
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] font-medium leading-relaxed text-[#3D3C36]">
                        {s.detail}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Inline Table */}
            {node.table && (
              <section className="border-t-2 border-[#050505] pt-4">
                <h3 className="font-display mb-2.5 text-xs font-extrabold uppercase tracking-wide text-[#050505]">
                  {node.table.caption}
                </h3>
                <div className="brutal-box-sm overflow-x-auto rounded-[4px] bg-white">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b-2 border-[#050505] bg-[#050505] text-[#FCEE64]">
                        {node.table.headers.map((h) => (
                          <th
                            key={h}
                            className="font-mono-tabular border-r border-white/25 px-2.5 py-2 text-[10.5px] font-bold uppercase tracking-wide last:border-r-0"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y-2 divide-[#050505]">
                      {node.table.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="align-top odd:bg-white even:bg-[#FDFCF3]">
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              className={`border-r border-[#050505]/25 px-2.5 py-2 leading-relaxed last:border-r-0 ${
                                cIdx === 0
                                  ? 'font-extrabold text-[#050505]'
                                  : 'font-medium text-[#3D3C36]'
                              }`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {node.table.footnote && (
                  <p className="font-mono-tabular mt-2 text-[11px] font-medium text-[#57564F]">
                    {node.table.footnote}
                  </p>
                )}
              </section>
            )}

            {/* For extra knowledge */}
            {node.extraKnowledge && (
              <section className="brutal-box-sm rounded-[4px] bg-[#FCF3C9] p-3.5">
                <h3 className="font-mono-tabular mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#050505]">
                  {node.extraKnowledge.title}
                </h3>
                <p className="text-[13px] font-medium leading-relaxed text-[#050505]">
                  {node.extraKnowledge.body}
                </p>
              </section>
            )}

            {/* Assignment */}
            {node.assignment && (
              <section className="brutal-box-sm overflow-hidden rounded-[4px] bg-white">
                <div className="border-b-2 border-[#050505] bg-[#69C9FC] px-3.5 py-1.5">
                  <h3 className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#050505]">
                    {node.assignment.label}
                  </h3>
                </div>
                <p className="p-3.5 text-[13px] font-medium leading-relaxed text-[#050505]">
                  {node.assignment.prompt}
                </p>
              </section>
            )}

            {/* Connected child topics */}
            {node.childrenIds.length > 0 && (
              <section className="border-t-2 border-[#050505] pt-4">
                <h3 className="font-mono-tabular mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#57564F]">
                  Connected Concepts
                </h3>
                <div className="space-y-2">
                  {node.childrenIds.map((cid) => {
                    const child = CONCEPT_MAP[cid];
                    if (!child) return null;
                    return (
                      <button
                        key={cid}
                        type="button"
                        onClick={() => onJumpToConcept(cid)}
                        className="brutal-btn flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] bg-white px-3 py-2 text-left hover:bg-[#FCF3C9]"
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-extrabold text-[#050505]">
                            {child.title}
                          </div>
                          <div className="font-mono-tabular text-[10.5px] font-medium text-[#57564F]">
                            {child.section} · {child.pageRef}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
