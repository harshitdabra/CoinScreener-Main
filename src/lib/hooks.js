import { useCallback, useEffect, useRef, useState } from "react";

// Runs a request, ignores answers that arrive after the inputs changed
export function useLoad(request, deps) {
  const [state, setState] = useState({ data: null, error: null });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setState((s) => ({ ...s, error: null }));
    request()
      .then((data) => current && setState({ data, error: null }))
      .catch((error) => current && setState({ data: null, error: error.message }));
    return () => {
      current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);
  return { ...state, retry: () => setAttempt((n) => n + 1) };
}

export function useWidth() {
  const ref = useRef(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return [ref, width];
}

function readWatchlist() {
  try {
    const saved = JSON.parse(localStorage.getItem("watchlist"));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export function useWatchlist() {
  const [ids, setIds] = useState(readWatchlist);
  const toggle = useCallback((id) => {
    setIds((now) => {
      const next = now.includes(id) ? now.filter((x) => x !== id) : [...now, id];
      localStorage.setItem("watchlist", JSON.stringify(next));
      return next;
    });
  }, []);
  return [ids, toggle];
}
