import { useSyncExternalStore } from "react";
import { emptyData } from "./defaults";
import type { WizardData } from "./types";

const KEY = "wealthcompass:data";

function load(): WizardData {
  if (typeof window === "undefined") return emptyData;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return emptyData;
    return { ...emptyData, ...JSON.parse(raw) };
  } catch {
    return emptyData;
  }
}

let state: WizardData = emptyData;
let hydrated = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((l) => l());
}

function ensureHydrated() {
  if (!hydrated && typeof window !== "undefined") {
    state = load();
    hydrated = true;
  }
}

export const wizardStore = {
  get(): WizardData {
    ensureHydrated();
    return state;
  },
  set(updater: (prev: WizardData) => WizardData) {
    ensureHydrated();
    state = updater(state);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    }
    emit();
  },
  replace(next: WizardData) {
    state = next;
    hydrated = true;
    if (typeof window !== "undefined") {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    }
    emit();
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
};

export function useWizardData(): WizardData {
  return useSyncExternalStore(
    (l) => wizardStore.subscribe(l),
    () => wizardStore.get(),
    () => emptyData,
  );
}
