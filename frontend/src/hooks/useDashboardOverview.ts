import { useCallback, useEffect, useState } from 'react';
import { fetchDashboardOverview } from '../services/api';
import type { DashboardOverviewResponse } from '../types/api';

interface UseDashboardOverviewResult {
  data: DashboardOverviewResponse | null;
  isLoading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDashboardOverview(): UseDashboardOverviewResult {
  const [data, setData] = useState<DashboardOverviewResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState<number>(0);

  const refresh = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);

    fetchDashboardOverview(controller.signal)
      .then((overview) => {
        setData(overview);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to reach the NexFlow backend right now.';
        setError(message);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => {
      controller.abort();
    };
  }, [reloadToken]);

  return { data, isLoading, error, refresh };
}
