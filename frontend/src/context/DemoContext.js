"use client";

/**
 * Demo Mode Context
 * When enabled, the app uses mock data instead of real API/blockchain calls.
 * This lets you see the full app flow without any backend services.
 */

import { createContext, useContext, useState } from "react";

const DemoContext = createContext(null);

export function DemoProvider({ children }) {
  const [isDemoMode, setIsDemoMode] = useState(false);

  const enableDemo = () => setIsDemoMode(true);
  const disableDemo = () => setIsDemoMode(false);

  return (
    <DemoContext.Provider value={{ isDemoMode, enableDemo, disableDemo }}>
      {children}
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used within DemoProvider");
  return ctx;
}
