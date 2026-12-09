import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { byId } from './data/products.js';

const CartCtx = createContext(null);
const KEY = 'vibratto.cart';

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY)) || [];
    return raw.filter((l) => byId(l.id) && l.qty > 0);
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [lines, setLines] = useState(load);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAdded, setLastAdded] = useState(null);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* ignore */ }
  }, [lines]);

  const add = useCallback((id, { size, color, qty = 1 }, { open = true } = {}) => {
    const key = `${id}|${size}|${color}`;
    setLines((ls) => {
      const found = ls.find((l) => l.key === key);
      if (found) return ls.map((l) => (l.key === key ? { ...l, qty: Math.min(10, l.qty + qty) } : l));
      return [...ls, { key, id, size, color, qty }];
    });
    setLastAdded(key);
    if (open) setDrawerOpen(true);
  }, []);

  const setQty = useCallback((key, qty) => {
    setLines((ls) => (qty <= 0 ? ls.filter((l) => l.key !== key) : ls.map((l) => (l.key === key ? { ...l, qty: Math.min(10, qty) } : l))));
  }, []);
  const remove = useCallback((key) => setLines((ls) => ls.filter((l) => l.key !== key)), []);
  const clear = useCallback(() => setLines([]), []);

  const value = useMemo(() => {
    const items = lines.map((l) => {
      const p = byId(l.id);
      return { ...l, product: p, lineTotal: p.price * l.qty };
    });
    return {
      items,
      count: lines.reduce((s, l) => s + l.qty, 0),
      subtotal: items.reduce((s, l) => s + l.lineTotal, 0),
      add, setQty, remove, clear,
      drawerOpen, openDrawer: () => setDrawerOpen(true), closeDrawer: () => setDrawerOpen(false),
      lastAdded,
    };
  }, [lines, add, setQty, remove, clear, drawerOpen, lastAdded]);

  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>;
}

export const useCart = () => useContext(CartCtx);
