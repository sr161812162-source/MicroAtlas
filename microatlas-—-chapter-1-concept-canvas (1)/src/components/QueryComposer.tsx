import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { AlertCircle, ArrowRight, Search, X } from 'lucide-react';
import {
  CATEGORY_STYLE,
  CHAPTER_META,
  CONCEPT_NODES,
  GLOSSARY_ENTRIES,
  STARTER_QUERIES,
} from '../data/chapter1';
import { searchChapter1 } from '../utils/search';
import type { ConceptNodeData } from '../types/concept';

interface QueryComposerProps {
  mode: 'empty' | 'floating';
  initialQuery?: string;
  onSelectConcept: (node: ConceptNodeData, queryUsed: string) => void;
  onClose?: () => void;
}

const MICROBE_BARS = [
  { label: 'Bacteria', color: '#69C9FC' },
  { label: 'Fungi', color: '#7FE5A5' },
  { label: 'Protozoa', color: '#BE82FB' },
  { label: 'Algae', color: '#FFFFFF' },
  { label: 'Viruses', color: '#FD699A' },
];

export function QueryComposer({
  mode,
  initialQuery = '',
  onSelectConcept,
  onClose,
}: QueryComposerProps) {
  const [query, setQuery] = useState(initialQuery);
  const [submittedError, setSubmittedError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const searchResult = useMemo(() => searchChapter1(query, 6), [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setSubmittedError('Enter a topic from Chapter 1 (for example, "nitrogen fixation" or "vaccines").');
      return;
    }

    const res = searchChapter1(trimmed, 6);
    if (res.outOfScopeTopic && res.matches.length === 0) {
      setSubmittedError(
        `"${trimmed}" belongs to ${res.outOfScopeTopic}, outside Chapter 1. Try a topic from pp. 1–15 below.`,
      );
      return;
    }

    if (res.matches.length === 0) {
      setSubmittedError(
        `No matching concept found for "${trimmed}" inside Chapter 1 (Applications of Micro-organisms).`,
      );
      return;
    }

    setSubmittedError(null);
    onSelectConcept(res.matches[0].node, trimmed);
  };

  const handleQuickPick = (text: string) => {
    setQuery(text);
    setSubmittedError(null);
    const res = searchChapter1(text, 1);
    if (res.matches.length > 0) {
      onSelectConcept(res.matches[0].node, text);
    }
  };

  if (mode === 'floating') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -8, scale: 0.98 }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-auto w-full max-w-xl overflow-hidden rounded-[4px] border-[3px] border-[#050505] bg-white shadow-[7px_7px_0_#050505]"
      >
        <div className="flex items-center justify-between border-b-2 border-[#050505] bg-[#050505] px-4 py-1.5">
          <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#FCEE64]">
            Chapter 1 Query · pp. 1–15
          </span>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close query bar"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-[2px] border border-white/40 text-white transition-colors hover:border-[#FCEE64] hover:bg-[#FCEE64] hover:text-[#050505]"
            >
              <X className="h-3.5 w-3.5 stroke-[2.5]" aria-hidden="true" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 border-b-2 border-[#050505] bg-[#FDFCF3] px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
          <label htmlFor="floating-concept-query" className="sr-only">
            Search Chapter 1 concept to add to canvas
          </label>
          <input
            ref={inputRef}
            id="floating-concept-query"
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSubmittedError(null);
            }}
            placeholder="Query Chapter 1 (e.g. bio-remediation, viruses, Activity 1.1)..."
            className="w-full bg-transparent text-sm font-medium text-[#050505] placeholder:text-[#57564F] focus:outline-none"
          />
          <button
            type="submit"
            className="brutal-btn cursor-pointer whitespace-nowrap shrink-0 rounded-[4px] bg-[#FCEE64] px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#050505] focus-visible:outline-2 focus-visible:outline-[#050505]"
          >
            Generate
          </button>
        </form>

        {(submittedError || (query.trim().length >= 2 && searchResult.outOfScopeTopic && searchResult.matches.length === 0)) && (
          <div
            role="alert"
            className="flex items-start gap-2.5 border-b-2 border-[#050505] bg-[#FD699A] px-4 py-2.5 text-xs font-bold leading-relaxed text-[#050505]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
            <span>
              {submittedError ||
                `That topic appears in ${searchResult.outOfScopeTopic}. This canvas is limited to Chapter 1: Applications of Micro-organisms (pp. 1–15).`}
            </span>
          </div>
        )}

        <div className="atlas-scroll max-h-72 overflow-y-auto bg-white">
          {query.trim().length > 0 && searchResult.matches.length > 0 ? (
            <ul className="divide-y-2 divide-[#050505]">
              {searchResult.matches.map((item) => {
                const style = CATEGORY_STYLE[item.node.category];
                return (
                  <li key={item.node.id}>
                    <button
                      type="button"
                      onClick={() => onSelectConcept(item.node, query.trim())}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[#FCF3C9] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
                    >
                      <div className="min-w-0">
                        <div className="font-display text-sm font-extrabold text-[#050505]">
                          {item.node.title}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#57564F]">
                          <span
                            className="inline-block h-2.5 w-2.5 shrink-0 rounded-[1px] border border-[#050505]"
                            style={{ backgroundColor: style.accentHex }}
                            aria-hidden="true"
                          />
                          <span className="font-bold text-[#050505]">{item.node.section}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">{item.node.pageRef}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.reason}</span>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="p-3.5">
              <p className="font-mono-tabular mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#57564F]">
                Suggested Chapter 1 queries
              </p>
              <div className="flex flex-wrap gap-2">
                {STARTER_QUERIES.map((text) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => handleQuickPick(text)}
                    className="brutal-btn cursor-pointer rounded-[4px] bg-[#FCF3C9] px-2.5 py-1.5 text-xs font-bold text-[#050505] hover:bg-[#FCEE64]"
                  >
                    {text}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="pointer-events-auto w-full max-w-5xl px-4 md:px-6"
      aria-label="Start exploring Chapter 1"
    >
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[minmax(0,1fr)_330px] lg:gap-12">
        {/* Left column: Heavy editorial hero + query input */}
        <div className="min-w-0">
          <div className="mb-4 inline-flex items-center gap-2 rounded-[2px] border-2 border-[#050505] bg-[#FCF3C9] px-3 py-1 shadow-[3px_3px_0_#050505]">
            <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[#050505]">
              {CHAPTER_META.source}
            </span>
          </div>

          <h1 className="font-display mb-4 text-balance text-[34px] font-black leading-[1.02] tracking-tight text-[#050505] sm:text-[42px] md:text-[50px]">
            Applications of{' '}
            <mark className="inline-block bg-[#FCEE64] px-2 py-0.5 text-[#050505] [box-decoration-break:clone] border-2 border-[#050505] shadow-[4px_4px_0_#050505] mt-1">
              Micro-organisms
            </mark>
          </h1>

          <p className="mb-6 max-w-[56ch] text-[15px] font-medium leading-relaxed text-[#57564F] md:text-base">
            Query any concept, microbe group, activity, or table from Chapter 1 to place your opening card, then branch outward across the spatial canvas.
          </p>

          <form onSubmit={handleSubmit} className="mb-3 flex flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center gap-2.5 rounded-[4px] border-2 border-[#050505] bg-white px-3.5 py-2.5 shadow-[3px_3px_0_#050505] focus-within:bg-[#FDFCF3] focus-within:shadow-[5px_5px_0_#050505]">
              <Search className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
              <label htmlFor="start-concept-query" className="sr-only">
                Enter a Chapter 1 query to generate the initial concept card
              </label>
              <input
                ref={inputRef}
                id="start-concept-query"
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSubmittedError(null);
                }}
                placeholder="Try: Nitrogen, Viruses, Yoghurt..."
                className="w-full bg-transparent text-[15px] font-medium text-[#050505] placeholder:text-[#8C8A80] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="brutal-btn inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-[4px] bg-[#FFE600] px-5 py-2.5 text-sm font-black uppercase tracking-wide text-[#050505] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#050505]"
            >
              <span>Generate Card</span>
              <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5]" aria-hidden="true" />
            </button>
          </form>

          {(submittedError || (query.trim().length >= 3 && searchResult.outOfScopeTopic && searchResult.matches.length === 0)) && (
            <div
              role="alert"
              className="brutal-box-sm mb-4 flex items-start gap-2.5 rounded-[4px] bg-[#FD699A] px-3.5 py-2.5 text-xs font-bold leading-relaxed text-[#050505]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
              <span>
                {submittedError ||
                  `That topic belongs to ${searchResult.outOfScopeTopic}. This concept map is strictly restricted to Chapter 1 (pp. 1–15).`}
              </span>
            </div>
          )}

          {/* Live suggestions while typing */}
          {query.trim().length >= 2 && searchResult.matches.length > 0 && (
            <div className="brutal-box-sm mb-4 overflow-hidden rounded-[4px] bg-white">
              <ul className="divide-y-2 divide-[#050505]">
                {searchResult.matches.slice(0, 4).map((item) => {
                  const style = CATEGORY_STYLE[item.node.category];
                  return (
                    <li key={item.node.id}>
                      <button
                        type="button"
                        onClick={() => onSelectConcept(item.node, query.trim())}
                        className="flex w-full cursor-pointer items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[#FCF3C9]"
                      >
                        <div className="min-w-0">
                          <div className="font-display text-sm font-extrabold text-[#050505]">
                            {item.node.title}
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium text-[#57564F]">
                            <span
                              className="inline-block h-2.5 w-2.5 shrink-0 rounded-[1px] border border-[#050505]"
                              style={{ backgroundColor: style.accentHex }}
                              aria-hidden="true"
                            />
                            <span className="font-bold text-[#050505]">{item.node.section}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">{item.node.pageRef}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate">{item.reason}</span>
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 shrink-0 stroke-[2.5] text-[#050505]" aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          {/* Starter queries grid */}
          <div className="mt-6 border-t-2 border-[#050505] pt-4">
            <p className="font-mono-tabular mb-3 text-[11px] font-bold uppercase tracking-wider text-[#57564F]">
              Or start from a core Chapter 1 query
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {STARTER_QUERIES.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => handleQuickPick(text)}
                  className="brutal-btn group flex cursor-pointer items-center justify-between gap-2 rounded-[4px] bg-white px-3.5 py-2.5 text-left text-[13px] font-bold text-[#050505] hover:bg-[#FCF3C9] focus-visible:outline-2 focus-visible:outline-[#050505]"
                >
                  <span className="truncate">{text}</span>
                  <ArrowRight
                    className="h-3.5 w-3.5 shrink-0 stroke-[2.5] text-[#050505] transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right column: Layered physical Chapter 1 textbook object */}
        <div className="hidden items-center justify-center pl-5 lg:flex" aria-hidden="true">
          <div className="brutal-book w-full max-w-[300px] rounded-[2px] p-5 text-[#050505]">
            <div className="mb-4 flex items-center justify-between border-b-[3px] border-[#050505] pb-2.5">
              <span className="font-display text-2xl font-black tracking-tight">CH. 01</span>
              <span className="font-mono-tabular rounded-[2px] border-2 border-[#050505] bg-white px-2 py-0.5 text-[11px] font-bold">
                pp. 1–15
              </span>
            </div>

            <div className="mb-5">
              <div className="font-mono-tabular mb-1 text-[10px] font-bold uppercase tracking-widest">
                Grade 9 Science · Part I
              </div>
              <div className="font-display text-[22px] font-black leading-[1.08] tracking-tight">
                Applications of Micro-organisms
              </div>
            </div>

            <div className="mb-5 space-y-1.5 border-y-2 border-[#050505] py-3">
              {MICROBE_BARS.map((bar) => (
                <div
                  key={bar.label}
                  className="flex items-center justify-between border-2 border-[#050505] px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                  style={{ backgroundColor: bar.color }}
                >
                  <span>{bar.label}</span>
                  <span className="font-mono-tabular text-[10px]">Table 1.1</span>
                </div>
              ))}
            </div>

            <div className="font-mono-tabular flex items-center justify-between text-[11px] font-bold uppercase">
              <span>{CONCEPT_NODES.length} cards</span>
              <span>·</span>
              <span>2 tables</span>
              <span>·</span>
              <span>{GLOSSARY_ENTRIES.length} terms</span>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
