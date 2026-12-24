"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/** The child's cards cover the page. The phone's Back button closes them instead of leaving. */
export function useOverlay<T>(onClosed: () => void) {
  const [value, setValue] = useState<T | null>(null);
  const closing = useRef(false); // a double tap must not go back twice
  useEffect(() => {
    if (value === null) return;
    const back = () => { setValue(null); setTimeout(onClosed); };
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [value, onClosed]);
  const open = useCallback((v: T) => { closing.current = false; history.pushState(null, ""); setValue(v); }, []);
  const close = useCallback(() => { if (closing.current) return; closing.current = true; history.back(); }, []);
  return { value, open, close };
}
