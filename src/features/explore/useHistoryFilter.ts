import { useCallback, useEffect, useState } from 'react';

import type { ExploreQuery } from './exploreSnapshot';

import type { ExploreWindow } from '../../api';
import { TAG_SEARCH_DELAY_MS } from '../library/tagInputTokens';

/**
 * History's own tag box and period. An Explore search left in the main box must not narrow
 * History, so it keeps separate filters. `historyTags` is the lower-cased box once typing
 * settles; `searchHistoryNow` applies a value without waiting.
 */
export function useHistoryFilter(resumed?: ExploreQuery['history']) {
  const [historyTagInput, setHistoryTagInput] = useState(resumed?.tags ?? '');
  const [historyTags, setHistoryTags] = useState(resumed?.tags ?? '');
  const [historyPeriod, setHistoryPeriod] = useState<ExploreWindow>(resumed?.period ?? 'all');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setHistoryTags(historyTagInput.trim().toLowerCase());
    }, TAG_SEARCH_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [historyTagInput]);

  const searchHistoryNow = useCallback((value: string) => {
    setHistoryTagInput(value);
    setHistoryTags(value.trim().toLowerCase());
  }, []);

  return {
    historyTagInput,
    setHistoryTagInput,
    historyTags,
    historyPeriod,
    setHistoryPeriod,
    searchHistoryNow
  };
}
