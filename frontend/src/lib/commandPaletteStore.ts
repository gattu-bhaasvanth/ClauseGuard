"use client";

import { useState, useEffect } from "react";

type CommandPaletteListener = (isOpen: boolean, initialQuery?: string) => void;

let isOpenState = false;
let currentInitialQuery = "";
const listeners = new Set<CommandPaletteListener>();

function notify() {
  listeners.forEach((listener) => listener(isOpenState, currentInitialQuery));
}

export function openCommandPalette(query: string = "") {
  isOpenState = true;
  currentInitialQuery = query;
  notify();
}

export function closeCommandPalette() {
  isOpenState = false;
  currentInitialQuery = "";
  notify();
}

export function toggleCommandPalette() {
  isOpenState = !isOpenState;
  notify();
}

export function useCommandPalette() {
  const [isOpen, setIsOpen] = useState(isOpenState);
  const [initialQuery, setInitialQuery] = useState(currentInitialQuery);

  useEffect(() => {
    const listener: CommandPaletteListener = (open, query) => {
      setIsOpen(open);
      if (query !== undefined) setInitialQuery(query);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, []);

  return {
    isOpen,
    initialQuery,
    open: openCommandPalette,
    close: closeCommandPalette,
    toggle: toggleCommandPalette,
  };
}
