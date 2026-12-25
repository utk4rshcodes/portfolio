import { ArrowUp, PencilLine } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { PaperPlaneMark } from './Doodles';

export function Footer() {
  const { data, hasDraft, isEditMode, openStudio } = usePortfolio();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-dashed border-[#262421]/25 bg-[#f1ebdc]/65">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-[#5a544b] sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-mono">
          <PaperPlaneMark className="h-5 w-5" />
          <span>
            © {year} {data.profile.name}
          </span>
          <span className="text-[#a59d8f]">·</span>
          <span>Developer Notebook</span>
        </div>

        <div className="flex items-center gap-4">
          {isEditMode && (
            <button
              type="button"
              onClick={openStudio}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded border border-[#262421]/35 bg-[#fffdf8] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#262421] hover:bg-[#f4e396]"
            >
              <PencilLine className="h-3 w-3 text-[#a63a2b]" />
              <span>Edit Notebook{hasDraft ? ' (Draft)' : ''}</span>
            </button>
          )}
          <a
            href="#top"
            className="inline-flex items-center gap-1 font-mono font-semibold text-[#262421] hover:text-[#a63a2b]"
          >
            <span>Top</span>
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
