'use client';

import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';

import { fetchJson } from '@/utils/fetchJson';
import { queryIndexer } from '@/utils/queryIndexer';

import { fetchRevenue, isRecent, type LiveRevenue } from './liveRevenue';
import { fetchSampleRevenue, getDevelopmentStats } from './sampleStats';
import { parseTideEnds, TIDES_QUERY } from './tides';

const TVL_ENDPOINT =
  process.env.NEXT_PUBLIC_TVL_ENDPOINT ||
  'https://app.neverland.money/api/neverland/tvl';

const PROTOCOL_STATS_QUERY = `query ProtocolOverview {
  ProtocolStats_by_pk(id: "1") {
    totalRevenueUsd
    totalTransactions
    uniqueUsers
    totalSelfRepayCount
  }
}`;

interface TvlData {
  // The endpoint answers 200 with nulls when the market totals are
  // unavailable, so nothing sourced from them is guaranteed to be a number.
  tvl: string | null;
  tvlRaw: number | null;
  totalBorrowed: string | null;
  totalBorrowedRaw: number | null;
  activeReserves: number;
  totalReserves: number;
  timestamp: string;
  chainId: number;
  market: string;
}

interface ProtocolStats {
  totalRevenueUsd: string;
  totalTransactions: number;
  uniqueUsers: number;
  totalSelfRepayCount: number;
}

type CombinedStats = Partial<TvlData> & Partial<ProtocolStats>;

// How often the count learns about new transactions
const REVENUE_REFRESH = 5 * 60_000;
const TIDES_REFRESH = 60 * 60_000;

interface UserbaseContextType {
  data: CombinedStats | null;
  /** Null until both of its sources have answered. */
  revenue: LiveRevenue | null;
  /** When the latest Tides end. Null until the indexer answers or fails. */
  tideEnds: number[] | null;
  loading: boolean;
  error: Error | null;
}

export const UserbaseContext = createContext<UserbaseContextType | undefined>(
  undefined,
);

export function UserbaseProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CombinedStats | null>(null);
  const [revenue, setRevenue] = useState<LiveRevenue | null>(null);
  const [tideEnds, setTideEnds] = useState<number[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchTvlData = (): Promise<TvlData> => fetchJson(TVL_ENDPOINT);

  const fetchProtocolStats = async (): Promise<ProtocolStats> => {
    const data = await queryIndexer(PROTOCOL_STATS_QUERY);

    // Hasura types: totalRevenueUsd is Float (number), totalTransactions is
    // BigInt (string), the counts are Int (number); Number() covers all.
    const stats = data?.ProtocolStats_by_pk;
    return {
      totalRevenueUsd: String(stats?.totalRevenueUsd ?? '0'),
      totalTransactions: Number(stats?.totalTransactions ?? 0),
      uniqueUsers: Number(stats?.uniqueUsers ?? 0),
      totalSelfRepayCount: Number(stats?.totalSelfRepayCount ?? 0),
    };
  };

  const fetchData = async () => {
    const developmentStats = getDevelopmentStats();
    if (developmentStats) {
      setData(developmentStats);
      setLoading(false);
      return;
    }

    // Settled rather than all: one failing source must only cost its own
    // stats, never drag the figures that did arrive back behind the blur.
    const [tvlResult, statsResult] = await Promise.allSettled([
      fetchTvlData(),
      fetchProtocolStats(),
    ]);

    const failures = [tvlResult, statsResult]
      .filter((result) => result.status === 'rejected')
      .map((result) => result.reason);

    failures.forEach((reason) => {
      console.error('Error fetching stats:', reason);
    });

    if (tvlResult.status === 'rejected' && statsResult.status === 'rejected') {
      setError(
        failures[0] instanceof Error ? failures[0] : new Error('Unknown error'),
      );
      // Nothing usable arrived: stay loading so every stat keeps its blur.
      return;
    }

    setData({
      ...(tvlResult.status === 'fulfilled' ? tvlResult.value : {}),
      ...(statsResult.status === 'fulfilled' ? statsResult.value : {}),
    });
    setError(
      failures.length === 0
        ? null
        : failures[0] instanceof Error
          ? failures[0]
          : new Error('Unknown error'),
    );
    setLoading(false);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: fetch once, on mount
  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    const sample = getDevelopmentStats();
    let isMounted = true;
    const refresh = async () => {
      try {
        const latest = await (sample
          ? fetchSampleRevenue(sample.totalRevenueUsd)
          : fetchRevenue());
        if (isMounted) setRevenue(latest);
      } catch (reason) {
        console.error('Error fetching revenue:', reason);
        // The last good answer keeps counting at its pace, but not forever
        if (isMounted) {
          setRevenue((last) =>
            last && isRecent(last, Date.now()) ? last : null,
          );
        }
      }
    };
    refresh();
    const interval = setInterval(refresh, REVENUE_REFRESH);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  // Not a figure to hide, so `pnpm dev` asks for the real schedule too
  useEffect(() => {
    let isMounted = true;
    const refresh = async () => {
      try {
        const latest = parseTideEnds(await queryIndexer(TIDES_QUERY));
        if (isMounted) setTideEnds(latest);
      } catch (reason) {
        console.error('Error fetching the Tides:', reason);
        if (isMounted) setTideEnds((known) => known ?? []);
      }
    };
    refresh();
    const interval = setInterval(refresh, TIDES_REFRESH);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <UserbaseContext value={{ data, revenue, tideEnds, loading, error }}>
      {children}
    </UserbaseContext>
  );
}

export function useUserbaseContext() {
  const context = useContext(UserbaseContext);
  if (context === undefined) {
    throw new Error(
      'useUserbaseContext must be used within a UserbaseProvider',
    );
  }
  return context;
}

/**
 * Whether a stat actually came back from the backend and can be shown.
 *
 * A missing, malformed or zero figure is never a real measurement, so it must
 * keep its blurred placeholder instead of being published as a number.
 * @param value - Raw stat value as delivered by the API
 * @returns True only for a finite value greater than zero
 */
export function hasStatValue(
  value: string | number | null | undefined,
): value is string | number {
  if (value === null || value === undefined) {
    return false;
  }

  // Number() and not parseFloat(): the latter parses a leading prefix, so
  // "12invalid" would pass as 12 and "1,234" as 1, publishing an invented
  // figure as a measurement. The whole string has to be a number.
  const numeric = typeof value === 'string' ? Number(value) : value;
  return Number.isFinite(numeric) && numeric > 0;
}

/**
 * Format a number with thousand separators
 * @param num - Number to format
 * @returns Formatted string (e.g., "1,234,567")
 */
export function formatNumber(num: number): string {
  return num.toLocaleString('en-US');
}
