"use client";
import { useEffect } from "react";

const CAN_FOCUS = "button:not(:disabled), a[href], input, textarea, select, summary";
/** When the button you just pressed disappears, the keyboard stays next to where it was instead of jumping to the top of the page. */
export function KeepFocus() {
  useEffect(() => {
    let last: Element | null = null, around: Element[] = [];
    const remember = (e: FocusEvent) => {
      last = e.target as Element; around = [];
      for (let p = last.parentElement; p && p !== document.body; p = p.parentElement) around.push(p);
    };
    const look = () => {
      if (!last || last.isConnected || (document.activeElement && document.activeElement !== document.body)) return;
      const place = around.find((p) => p.isConnected && [...p.querySelectorAll<HTMLElement>(CAN_FOCUS)].some((el) => el.offsetParent));
      last = null;
      [...(place?.querySelectorAll<HTMLElement>(CAN_FOCUS) ?? [])].find((el) => el.offsetParent)?.focus({ preventScroll: true });
    };
    document.addEventListener("focusin", remember);
    const watch = new MutationObserver(() => setTimeout(look, 60)); // a screen that moves the focus itself goes first
    watch.observe(document.body, { childList: true, subtree: true });
    return () => { document.removeEventListener("focusin", remember); watch.disconnect(); };
  }, []);
  return null;
}
