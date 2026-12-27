import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, CheckCircle2, X, XCircle } from 'lucide-react';
import {
  CATEGORY_STYLE,
  CONCEPT_MAP,
  CONCEPT_NODES,
  GLOSSARY_ENTRIES,
  QUIZ_QUESTIONS,
} from '../data/chapter1';
import type { ReferenceTab } from '../types/concept';

interface ReferenceDrawerProps {
  activeTab: ReferenceTab | null;
  onChangeTab: (tab: ReferenceTab) => void;
  onClose: () => void;
  onOpenNodeOnCanvas: (nodeId: string) => void;
}

const TABS: Array<{ id: ReferenceTab; label: string }> = [
  { id: 'index', label: 'Index' },
  { id: 'table11', label: 'Table 1.1' },
  { id: 'table12', label: 'Table 1.2' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'quiz', label: 'Self-Check' },
];

function DarkSkeleton({ tab }: { tab: ReferenceTab }) {
  const isTable = tab === 'table11' || tab === 'table12';
  return (
    <div
      data-testid="reference-skeleton"
      aria-busy="true"
      aria-label="Loading section"
      className="min-h-[320px] rounded-[4px] border-2 border-[#050505] bg-[#111111] p-4 shadow-[4px_4px_0_#050505]"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="h-4 w-44 rounded-[2px] bg-[#191A1D] ring-1 ring-white/10" />
        <div className="h-4 w-16 rounded-[2px] bg-[#FCEE64]/90" />
      </div>
      {isTable ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <div className="h-7 rounded-[2px] bg-[#24262B]" />
            <div className="h-7 rounded-[2px] bg-[#24262B]" />
            <div className="h-7 rounded-[2px] bg-[#24262B]" />
          </div>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="grid grid-cols-3 gap-2">
              <div className="h-12 rounded-[2px] bg-[#191A1D]" />
              <div className="h-12 rounded-[2px] bg-[#191A1D]" />
              <div className="h-12 rounded-[2px] bg-[#191A1D]" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-[2px] bg-[#191A1D] p-3 ring-1 ring-white/10"
            >
              <div className="space-y-1.5">
                <div className="h-3.5 w-48 rounded-[2px] bg-[#2B2D33]" />
                <div className="h-2.5 w-28 rounded-[2px] bg-[#222429]" />
              </div>
              <div className="h-4 w-4 rounded-[2px] bg-[#2B2D33]" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ReferenceDrawer({
  activeTab,
  onChangeTab,
  onClose,
  onOpenNodeOnCanvas,
}: ReferenceDrawerProps) {
  const [glossaryFilter, setGlossaryFilter] = useState('');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [isSkeleton, setIsSkeleton] = useState(false);
  const prevTabRef = useRef<ReferenceTab | null>(null);

  useEffect(() => {
    if (!activeTab) {
      prevTabRef.current = null;
      setIsSkeleton(false);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prevTabRef.current && prevTabRef.current !== activeTab && !prefersReduced) {
      setIsSkeleton(true);
      const timer = window.setTimeout(() => setIsSkeleton(false), 210);
      prevTabRef.current = activeTab;
      return () => window.clearTimeout(timer);
    }

    prevTabRef.current = activeTab;
    setIsSkeleton(false);
  }, [activeTab]);

  const filteredGlossary = useMemo(() => {
    const q = glossaryFilter.trim().toLowerCase();
    if (!q) return GLOSSARY_ENTRIES;
    return GLOSSARY_ENTRIES.filter(
      (entry) =>
        entry.term.toLowerCase().includes(q) ||
        entry.definition.toLowerCase().includes(q),
    );
  }, [glossaryFilter]);

  const table11 = CONCEPT_MAP['micro-groups']?.table;
  const table12 = CONCEPT_MAP['human-diseases']?.table;

  const answeredCount = Object.keys(answers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => answers[q.id] === q.correctIndex).length;

  return (
    <AnimatePresence>
      {activeTab && (
        <motion.aside
          key="reference-drawer"
          role="dialog"
          aria-modal="false"
          aria-label="Chapter 1 reference drawer"
          initial={{ x: '-100%', opacity: 0.96 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '-100%', opacity: 0.96 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-0 left-0 z-40 flex max-h-[82vh] w-full flex-col border-t-[3px] border-[#050505] bg-[#FDFCF3] shadow-[0_-6px_0_#050505] md:top-16 md:bottom-0 md:max-h-none md:w-[492px] md:border-t-0 md:border-r-[3px] md:shadow-[6px_0_0_#050505]"
        >
          {/* Solid black header */}
          <div className="flex items-center justify-between gap-2 border-b-[3px] border-[#050505] bg-[#050505] px-4 py-3.5">
            <h2 className="font-display text-lg font-black uppercase tracking-tight text-white">
              Chapter 1 Reference
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close reference drawer"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-[3px] border-2 border-white/50 text-white transition-colors hover:border-[#FCEE64] hover:bg-[#FCEE64] hover:text-[#050505] focus-visible:outline-2 focus-visible:outline-[#FCEE64]"
            >
              <X className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          </div>

          {/* Segmented Tab Bar */}
          <div className="flex items-center gap-1 overflow-x-auto border-b-2 border-[#050505] bg-[#FCF3C9] px-3 py-2.5">
            {TABS.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChangeTab(tab.id)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[4px] border-2 px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wide transition-colors ${
                    isSelected
                      ? 'border-[#050505] bg-[#FCEE64] text-[#050505] shadow-[2px_2px_0_#050505]'
                      : 'border-transparent text-[#050505]/75 hover:border-[#050505] hover:bg-white hover:text-[#050505]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Panel Content */}
          <div className="atlas-scroll flex-1 overflow-y-auto p-4">
            {isSkeleton ? (
              <DarkSkeleton tab={activeTab} />
            ) : (
              <>
                {activeTab === 'index' && (
                  <div className="space-y-2">
                    <p className="font-mono-tabular mb-3 text-[11px] font-medium text-[#57564F]">
                      All {CONCEPT_NODES.length} concept cards strictly extracted from Chapter 1 (pp. 1–15). Click any entry to open it on the canvas.
                    </p>
                    {CONCEPT_NODES.map((item) => {
                      const style = CATEGORY_STYLE[item.category];
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onOpenNodeOnCanvas(item.id)}
                          className="brutal-btn flex w-full cursor-pointer items-center justify-between gap-3 rounded-[4px] bg-white px-3 py-2.5 text-left hover:bg-[#FCF3C9]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className="h-3 w-3 shrink-0 rounded-[1px] border border-[#050505]"
                              style={{ backgroundColor: style.accentHex }}
                              aria-hidden="true"
                            />
                            <div className="min-w-0">
                              <div className="font-display truncate text-sm font-extrabold text-[#050505]">
                                {item.title}
                              </div>
                              <div className="font-mono-tabular text-[10.5px] font-medium text-[#57564F]">
                                {item.section} · {item.pageRef}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {activeTab === 'table11' && table11 && (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-xs font-extrabold uppercase tracking-wide text-[#050505]">
                        {table11.caption}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenNodeOnCanvas('micro-groups')}
                        className="brutal-btn shrink-0 cursor-pointer whitespace-nowrap rounded-[3px] bg-[#69C9FC] px-2.5 py-1 text-[11px] font-extrabold uppercase text-[#050505]"
                      >
                        Open card
                      </button>
                    </div>
                    <div className="brutal-box-sm overflow-x-auto rounded-[4px] bg-white">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b-2 border-[#050505] bg-[#050505] text-[#FCEE64]">
                            {table11.headers.map((h) => (
                              <th
                                key={h}
                                className="font-mono-tabular border-r border-white/25 px-3 py-2 text-[10.5px] font-bold uppercase last:border-r-0"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#050505]">
                          {table11.rows.map((row, idx) => (
                            <tr key={idx} className="align-top odd:bg-white even:bg-[#FDFCF3]">
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className={`border-r border-[#050505]/25 px-3 py-2.5 leading-relaxed last:border-r-0 ${
                                    ci === 0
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
                    <p className="font-mono-tabular text-[11px] font-medium text-[#57564F]">
                      Note from textbook p. 3: Memorization of the scientific names in Table 1.1 is not needed.
                    </p>
                  </div>
                )}

                {activeTab === 'table12' && table12 && (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display text-xs font-extrabold uppercase tracking-wide text-[#050505]">
                        {table12.caption}
                      </p>
                      <button
                        type="button"
                        onClick={() => onOpenNodeOnCanvas('human-diseases')}
                        className="brutal-btn shrink-0 cursor-pointer whitespace-nowrap rounded-[3px] bg-[#FD699A] px-2.5 py-1 text-[11px] font-extrabold uppercase text-[#050505]"
                      >
                        Open card
                      </button>
                    </div>
                    <div className="brutal-box-sm overflow-x-auto rounded-[4px] bg-white">
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b-2 border-[#050505] bg-[#050505] text-[#FCEE64]">
                            {table12.headers.map((h) => (
                              <th
                                key={h}
                                className="font-mono-tabular border-r border-white/25 px-2.5 py-2 text-[10.5px] font-bold uppercase last:border-r-0"
                              >
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y-2 divide-[#050505]">
                          {table12.rows.map((row, idx) => (
                            <tr key={idx} className="align-top odd:bg-white even:bg-[#FDFCF3]">
                              {row.map((cell, ci) => (
                                <td
                                  key={ci}
                                  className={`border-r border-[#050505]/25 px-2.5 py-2 leading-relaxed last:border-r-0 ${
                                    ci === 0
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
                    {table12.footnote && (
                      <p className="font-mono-tabular text-[11px] font-medium text-[#57564F]">
                        {table12.footnote}
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'glossary' && (
                  <div className="space-y-3">
                    <div>
                      <label htmlFor="glossary-filter" className="sr-only">
                        Filter technical terms
                      </label>
                      <input
                        id="glossary-filter"
                        type="text"
                        value={glossaryFilter}
                        onChange={(e) => setGlossaryFilter(e.target.value)}
                        placeholder={`Filter ${GLOSSARY_ENTRIES.length} technical terms (p. 15)...`}
                        className="w-full rounded-[4px] border-2 border-[#050505] bg-white px-3 py-2 text-xs font-medium text-[#050505] shadow-[3px_3px_0_#050505] placeholder:text-[#8C8A80] focus:bg-[#FCF3C9] focus:outline-none"
                      />
                    </div>
                    <ul className="space-y-2">
                      {filteredGlossary.map((entry) => (
                        <li
                          key={entry.term}
                          className="rounded-[4px] border-2 border-[#050505] bg-white p-3 shadow-[3px_3px_0_#050505]"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-display text-sm font-extrabold text-[#050505]">
                              {entry.term}
                            </span>
                            <button
                              type="button"
                              onClick={() => onOpenNodeOnCanvas(entry.linkedNodeId)}
                              className="font-mono-tabular shrink-0 cursor-pointer rounded-[2px] border border-[#050505] bg-[#FCEE64] px-1.5 py-0.5 text-[10.5px] font-bold text-[#050505] hover:bg-[#FFE600]"
                            >
                              {entry.pageRef} →
                            </button>
                          </div>
                          <p className="mt-1.5 text-xs font-medium leading-relaxed text-[#3D3C36]">
                            {entry.definition}
                          </p>
                          <p className="mt-1.5 border-t border-[#050505]/20 pt-1 text-[11px] font-medium text-[#57564F]">
                            {entry.sinhala} · {entry.tamil}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {activeTab === 'quiz' && (
                  <div className="space-y-4">
                    <div className="brutal-box-sm flex items-center justify-between rounded-[4px] bg-[#FCF3C9] px-3.5 py-2.5">
                      <div>
                        <p className="font-display text-xs font-extrabold uppercase tracking-wide text-[#050505]">
                          Chapter 1 Exercise Questions (pp. 14–15)
                        </p>
                        <p className="font-mono-tabular text-[11px] font-bold text-[#050505]">
                          Score: {correctCount} / {QUIZ_QUESTIONS.length} · Answered: {answeredCount}
                        </p>
                      </div>
                      {answeredCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setAnswers({})}
                          className="brutal-btn cursor-pointer rounded-[3px] bg-white px-2.5 py-1 text-xs font-extrabold uppercase text-[#050505] hover:bg-[#FCEE64]"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {QUIZ_QUESTIONS.map((q, qIdx) => {
                      const chosen = answers[q.id];
                      const isAnswered = chosen !== undefined;
                      const isCorrect = chosen === q.correctIndex;

                      return (
                        <div
                          key={q.id}
                          className="brutal-box-sm rounded-[4px] bg-white p-3.5"
                        >
                          <p className="mb-2.5 text-[13px] font-bold leading-relaxed text-[#050505]">
                            <span className="font-mono-tabular mr-1.5 inline-block rounded-[2px] border border-[#050505] bg-[#FCEE64] px-1 text-[11px] font-bold text-[#050505]">
                              {qIdx + 1}
                            </span>
                            {q.prompt}
                          </p>

                          <div className="space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const selectedThis = chosen === optIdx;
                              const rightOption = optIdx === q.correctIndex;
                              let classes = 'bg-[#FDFCF3] text-[#050505] hover:bg-[#FCF3C9]';
                              if (isAnswered && rightOption) {
                                classes = 'bg-[#7FE5A5] text-[#050505]';
                              } else if (selectedThis && !rightOption) {
                                classes = 'bg-[#FD699A] text-[#050505]';
                              }

                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                                  }
                                  className={`brutal-btn flex w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] px-3 py-2 text-left text-xs font-bold ${classes}`}
                                >
                                  <span>{opt}</span>
                                  {isAnswered && rightOption && (
                                    <CheckCircle2 className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                                  )}
                                  {selectedThis && !rightOption && (
                                    <XCircle className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          {isAnswered && (
                            <div
                              className={`mt-3 flex items-start justify-between gap-2 rounded-[3px] border-2 border-[#050505] px-2.5 py-2 text-[11.5px] font-medium leading-relaxed text-[#050505] ${
                                isCorrect ? 'bg-[#7FE5A5]/45' : 'bg-[#FD699A]/35'
                              }`}
                            >
                              <span>
                                <strong className="font-extrabold uppercase">
                                  {isCorrect ? 'Correct.' : 'Not quite.'}
                                </strong>{' '}
                                {q.explanation}
                              </span>
                              <button
                                type="button"
                                onClick={() => onOpenNodeOnCanvas(q.linkedNodeId)}
                                className="shrink-0 cursor-pointer whitespace-nowrap rounded-[2px] border border-[#050505] bg-white px-2 py-0.5 text-[10.5px] font-extrabold uppercase text-[#050505] hover:bg-[#FCEE64]"
                              >
                                View
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
