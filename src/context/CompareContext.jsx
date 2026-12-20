import { createContext, useContext, useState } from 'react';

const CompareContext = createContext(null);

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState([]);
  const [drawerOpen, setDrawerOpen] = useState(false);

  function toggleCompare(pkg) {
    setCompareList((prev) => {
      const exists = prev.some((p) => p.id === pkg.id);
      if (exists) return prev.filter((p) => p.id !== pkg.id);
      if (prev.length >= 3) return [...prev.slice(1), pkg];
      return [...prev, pkg];
    });
  }

  function clearCompare() {
    setCompareList([]);
    setDrawerOpen(false);
  }

  return (
    <CompareContext.Provider
      value={{ compareList, toggleCompare, clearCompare, drawerOpen, setDrawerOpen }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
