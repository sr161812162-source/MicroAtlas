import { Maximize2, Minus, Plus, RotateCcw } from 'lucide-react';
import { MAX_SCALE, MIN_SCALE } from '../utils/canvasMath';

interface ZoomControlsProps {
  scale: number;
  nodeCount: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onResetZoom: () => void;
  onFitView: () => void;
  onClearCanvas: () => void;
}

export function ZoomControls({
  scale,
  nodeCount,
  onZoomIn,
  onZoomOut,
  onResetZoom,
  onFitView,
  onClearCanvas,
}: ZoomControlsProps) {
  const percent = Math.round(scale * 100);
  const canZoomIn = scale < MAX_SCALE - 0.01;
  const canZoomOut = scale > MIN_SCALE + 0.01;

  return (
    <div
      role="toolbar"
      aria-label="Canvas zoom and layout controls"
      className="pointer-events-auto flex items-stretch overflow-hidden rounded-[4px] border-2 border-[#050505] bg-white shadow-[4px_4px_0_#050505]"
    >
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        aria-label="Zoom out"
        className="flex h-10 w-9 cursor-pointer items-center justify-center border-r-2 border-[#050505] text-[#050505] transition-colors hover:bg-[#FCEE64] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
      >
        <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onResetZoom}
        aria-label={`Current zoom ${percent} percent. Click to reset to 100 percent`}
        className="font-mono-tabular h-10 min-w-[58px] cursor-pointer border-r-2 border-[#050505] bg-[#FDFCF3] px-2 text-center text-xs font-bold text-[#050505] transition-colors hover:bg-[#FCEE64] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
      >
        {percent}%
      </button>

      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        aria-label="Zoom in"
        className="flex h-10 w-9 cursor-pointer items-center justify-center border-r-2 border-[#050505] text-[#050505] transition-colors hover:bg-[#FCEE64] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
      >
        <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
      </button>

      <button
        type="button"
        onClick={onFitView}
        disabled={nodeCount === 0}
        aria-label="Fit all concept cards in view"
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap border-r-2 border-[#050505] px-3 text-xs font-extrabold uppercase tracking-wide text-[#050505] transition-colors hover:bg-[#69C9FC] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
      >
        <Maximize2 className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
        <span className="hidden sm:inline">Fit</span>
      </button>

      <button
        type="button"
        onClick={onClearCanvas}
        disabled={nodeCount === 0}
        aria-label="Clear concept canvas"
        className="inline-flex h-10 cursor-pointer items-center gap-1.5 whitespace-nowrap px-3 text-xs font-extrabold uppercase tracking-wide text-[#050505] transition-colors hover:bg-[#FD699A] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#050505]"
      >
        <RotateCcw className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" aria-hidden="true" />
        <span className="hidden sm:inline">Clear</span>
      </button>
    </div>
  );
}
