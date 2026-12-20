"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A text input whose value is mirrored into a URL search param after the user stops typing.
 *
 * - `urlValue`  : the current value in the URL (source of truth after navigation)
 * - `commit`    : writes the value to the URL (called after `delay` ms of inactivity)
 *
 * `lastSent` prevents the URL update that we caused ourselves from overwriting what the
 * user has typed in the meantime, while external changes (e.g. "Clear filters") still sync in.
 */
export function useDebouncedUrlParam(urlValue: string, commit: (value: string) => void, delay = 400) {
  const [value, setValue] = useState(urlValue);
  const lastSent = useRef(urlValue);
  const commitRef = useRef(commit);
  commitRef.current = commit;

  useEffect(() => {
    if (urlValue !== lastSent.current) {
      lastSent.current = urlValue;
      setValue(urlValue);
    }
  }, [urlValue]);

  useEffect(() => {
    if (value === lastSent.current) return;
    const timer = setTimeout(() => {
      lastSent.current = value;
      commitRef.current(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return [value, setValue] as const;
}
