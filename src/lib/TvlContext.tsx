'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

const TVL_ENDPOINT =
  process.env.NEXT_PUBLIC_TVL_ENDPOINT ||
  'https://app.neverland.money/api/neverland/tvl';

// Cache for 5 minutes
const CACHE_DURATION = 5 * 60 * 1000;

export interface TvlData {
  tvl: string;
  tvlRaw: number;
  totalBorrowed: string;
  totalBorrowedRaw: number;
  activeReserves: number;
  totalReserves: number;
  timestamp: string;
  chainId: number;
  market: string;
}

interface TvlContextType {
  data: TvlData | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

const TvlContext = createContext<TvlContextType | undefined>(undefined);

export function TvlProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<TvlData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const lastFetchTime = useRef<number>(0);

  const fetchData = async (forceRefresh = false) => {
    // Check cache
    const now = Date.now();
    if (!forceRefresh && data && now - lastFetchTime.current < CACHE_DURATION) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(TVL_ENDPOINT);

      if (!response.ok) {
        throw new Error(`Failed to fetch TVL data: ${response.statusText}`);
      }

      const result: TvlData = await response.json();
      setData(result);
      setError(null);
      lastFetchTime.current = now;
      setLoading(false);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'));
      // Keep loading=true on error to maintain blur effect
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: fetch once, on mount
  useEffect(() => {
    fetchData();
  }, []);

  return (
    <TvlContext.Provider
      value={{ data, loading, error, refetch: () => fetchData(true) }}
    >
      {children}
    </TvlContext.Provider>
  );
}

export function useTvlContext() {
  const context = useContext(TvlContext);
  if (context === undefined) {
    throw new Error('useTvlContext must be used within a TvlProvider');
  }
  return context;
}

/**
 * Format TVL value for display
 * @param tvl - TVL value as string (e.g., "425845.34")
 * @returns Formatted string (e.g., "425.85K" or "1.23M")
 */
export function formatTvl(tvl: string | number): string {
  // Same full-string conversion as hasStatValue: the guard and the formatter
  // must read a value identically, or a string the guard admits can format
  // into a different number than it was admitted for.
  const value = typeof tvl === 'string' ? Number(tvl) : tvl;

  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  } else if (value >= 1_000) {
    return `${(value / 1_000).toFixed(2)}K`;
  }

  return value.toFixed(2);
}
