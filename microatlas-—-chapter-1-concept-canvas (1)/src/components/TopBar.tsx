import { Search } from 'lucide-react';
import type { ReferenceTab } from '../types/concept';

interface TopBarProps {
  activeRefTab: ReferenceTab | null;
  onOpenRefTab: (tab: ReferenceTab) => void;
  onOpenQueryBar: () => void;
  onResetToHome: () => void;
}

const NAV_ITEMS: Array<{ id: ReferenceTab; label: string }> = [
  { id: 'index', label: 'Chapter Index' },
  { id: 'table11', label: 'Table 1.1' },
  { id: 'table12', label: 'Table 1.2' },
  { id: 'glossary', label: 'Glossary' },
  { id: 'quiz', label: 'Self-Check' },
];

export function TopBar({
  activeRefTab,
  onOpenRefTab,
  onOpenQueryBar,
  onResetToHome,
}: TopBarProps) {
  return (
    <header className="relative z-30 flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b-[3px] border-[#050505] bg-[#050505] px-4 md:gap-8 md:px-6">
      {/* Zone 1: Brand wordmark + yellow square mark */}
      <button
        type="button"
        onClick={onResetToHome}
        className="group inline-flex cursor-pointer items-center gap-2.5 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEE64]"
      >
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[3px] border-2 border-[#050505] bg-[#FFE600] text-[13px] font-black leading-none text-[#050505] transition-transform duration-150 group-hover:-translate-x-[1px] group-hover:-translate-y-[1px]"
        >
          M
        </span>
        <span className="font-display text-lg font-black tracking-tight text-white">
          MicroAtlas
        </span>
      </button>

      {/* Zone 2: Clean single-line navigation inside solid black header */}
      <nav aria-label="Chapter 1 reference" className="hidden items-center gap-1.5 md:flex">
        {NAV_ITEMS.map((item) => {
          const isActive = activeRefTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onOpenRefTab(item.id)}
              aria-pressed={isActive}
              className={`cursor-pointer whitespace-nowrap shrink-0 rounded-[4px] border-2 px-3 py-1.5 text-[13px] font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEE64] ${
                isActive
                  ? 'border-[#FCEE64] bg-[#FCEE64] text-[#050505]'
                  : 'border-transparent text-[#D8D7CE] hover:border-white/30 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Zone 3: Primary crisp rectangular actions */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onOpenRefTab('index')}
          className="cursor-pointer whitespace-nowrap shrink-0 rounded-[4px] border-2 border-[#FFE600] bg-[#FFE600] px-2.5 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#050505] transition-transform active:translate-x-[1px] active:translate-y-[1px] md:hidden"
        >
          Index
        </button>
        <button
          type="button"
          onClick={onOpenQueryBar}
          className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-[4px] border-2 border-white bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#050505] transition-[transform,background-color] duration-150 hover:-translate-x-[1px] hover:-translate-y-[1px] hover:bg-[#FCEE64] hover:border-[#FCEE64] active:translate-x-[1px] active:translate-y-[1px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCEE64] md:px-4 md:py-2 md:text-[13px]"
        >
          <Search className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
          <span>New Query</span>
        </button>
      </div>
    </header>
  );
}
