import { useSyncExternalStore } from "react";

// small flags kept in the visitor's browser, like "saw the cookie notice".
// undefined on the server and during hydration, when they can't be known yet
const listeners = new Set<() => void>();

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function setStored(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    // blocked or full. the flag just won't last past this page
  }
  memory.set(key, value);
  listeners.forEach((listener) => listener());
}

// remembers flags set during this visit even when storage is blocked
const memory = new Map<string, string>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStored(key: string): string | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => memory.get(key) ?? read(key),
    () => undefined,
  );
}

export const KEYS = {
  notice: "ochar-notice-seen",
  clubPopup: "ochar-club-popup-seen",
};
