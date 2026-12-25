import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import defaultData from '../data/portfolioData.json';
import type { PortfolioData } from '../data/types';

const STORAGE_KEY = 'portfolio_notebook_draft_v10';
const EDIT_MODE_KEY = 'portfolio_owner_edit_mode';

interface PortfolioContextValue {
  data: PortfolioData;
  hasDraft: boolean;
  isEditMode: boolean;
  studioOpen: boolean;
  openStudio: () => void;
  closeStudio: () => void;
  updateData: (updater: (prev: PortfolioData) => PortfolioData) => void;
  replaceData: (next: PortfolioData) => void;
  resetDraft: () => void;
  getSerializedJson: () => string;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

function loadInitialData(): { data: PortfolioData; hasDraft: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PortfolioData;
      if (parsed && parsed.profile && parsed.projects && parsed.openSource && parsed.cp) {
        return { data: parsed, hasDraft: true };
      }
    }
  } catch {
    // Ignore invalid localStorage content and fall back to committed JSON
  }
  return { data: defaultData as PortfolioData, hasDraft: false };
}

function loadInitialEditMode(): boolean {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.get('edit') === '1') {
      window.sessionStorage.setItem(EDIT_MODE_KEY, '1');
      return true;
    }
    if (params.get('edit') === '0') {
      window.sessionStorage.removeItem(EDIT_MODE_KEY);
      return false;
    }
    return window.sessionStorage.getItem(EDIT_MODE_KEY) === '1';
  } catch {
    return false;
  }
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(loadInitialData);
  const [data, setData] = useState<PortfolioData>(initial.data);
  const [hasDraft, setHasDraft] = useState<boolean>(initial.hasDraft);
  const [isEditMode, setIsEditMode] = useState<boolean>(loadInitialEditMode);
  const [studioOpen, setStudioOpen] = useState(false);

  // Secret owner shortcut: Ctrl+Shift+E reveals edit buttons & toggles the studio
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsEditMode(true);
        try {
          window.sessionStorage.setItem(EDIT_MODE_KEY, '1');
        } catch {
          // ignore
        }
        setStudioOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!hasDraft) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Storage quota or privacy mode fallback
    }
  }, [data, hasDraft]);

  const value = useMemo<PortfolioContextValue>(
    () => ({
      data,
      hasDraft,
      isEditMode,
      studioOpen,
      openStudio: () => setStudioOpen(true),
      closeStudio: () => setStudioOpen(false),
      updateData: (updater) => {
        setHasDraft(true);
        setData((prev) => updater(prev));
      },
      replaceData: (next) => {
        setHasDraft(true);
        setData(next);
      },
      resetDraft: () => {
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
        setHasDraft(false);
        setData(defaultData as PortfolioData);
      },
      getSerializedJson: () => JSON.stringify(data, null, 2),
    }),
    [data, hasDraft, isEditMode, studioOpen]
  );

  return <PortfolioContext.Provider value={value}>{children}</PortfolioContext.Provider>;
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error('usePortfolio must be used inside PortfolioProvider');
  }
  return ctx;
}
