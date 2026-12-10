'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartItem } from '@/lib/types';

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  totalAmount: number;
  addItem: (item: CartItem) => void;
  updateQuantity: (productId: string, color: string, quantity: number) => void;
  updateTier: (productId: string, color: string, tier: 'retail' | 'wholesale') => void;
  removeItem: (productId: string, color: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CART_STORAGE_KEY = 'surat_textile_inquiry_cart_v1';

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const sanitizeCart = (raw: unknown): CartItem[] => {
      if (!Array.isArray(raw)) return [];
      return raw.filter(
        (item): item is CartItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as CartItem).productId === 'string' &&
          typeof (item as CartItem).quantity === 'number' &&
          (item as CartItem).quantity > 0
      );
    };

    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        setItems(sanitizeCart(JSON.parse(raw)));
      }
    } catch {
      // Ignore corrupted local cart data
    } finally {
      setHydrated(true);
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_STORAGE_KEY) return;
      try {
        setItems(event.newValue ? sanitizeCart(JSON.parse(event.newValue)) : []);
      } catch {
        // Ignore malformed storage sync
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, hydrated]);

  const addItem = useCallback((incoming: CartItem) => {
    setItems((prev) => {
      const index = prev.findIndex(
        (i) => i.productId === incoming.productId && i.color === incoming.color
      );
      if (index === -1) {
        const qty =
          incoming.pricingTier === 'wholesale'
            ? Math.max(incoming.quantity, incoming.moq)
            : Math.max(1, incoming.quantity);
        const tier = qty >= incoming.moq ? 'wholesale' : incoming.pricingTier;
        return [...prev, { ...incoming, quantity: qty, pricingTier: tier }];
      }

      const next = [...prev];
      const existing = next[index];
      const mergedQty = existing.quantity + incoming.quantity;
      const mergedTier = mergedQty >= existing.moq ? 'wholesale' : existing.pricingTier;
      next[index] = {
        ...existing,
        quantity: mergedQty,
        pricingTier: mergedTier,
      };
      return next;
    });
  }, []);

  const updateQuantity = useCallback((productId: string, color: string, quantity: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.productId !== productId || item.color !== color) return item;
        const safeQty = Math.max(1, quantity);
        const tier = safeQty >= item.moq ? 'wholesale' : 'retail';
        return { ...item, quantity: safeQty, pricingTier: tier };
      })
    );
  }, []);

  const updateTier = useCallback(
    (productId: string, color: string, tier: 'retail' | 'wholesale') => {
      setItems((prev) =>
        prev.map((item) => {
          if (item.productId !== productId || item.color !== color) return item;
          const nextQty =
            tier === 'wholesale' ? Math.max(item.quantity, item.moq) : item.quantity;
          return { ...item, pricingTier: tier, quantity: nextQty };
        })
      );
    },
    []
  );

  const removeItem = useCallback((productId: string, color: string) => {
    setItems((prev) =>
      prev.filter((item) => !(item.productId === productId && item.color === color))
    );
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const { totalItems, totalAmount } = useMemo(() => {
    return items.reduce(
      (acc, item) => {
        const unitPrice =
          item.pricingTier === 'wholesale' ? item.wholesalePrice : item.retailPrice;
        acc.totalItems += item.quantity;
        acc.totalAmount += unitPrice * item.quantity;
        return acc;
      },
      { totalItems: 0, totalAmount: 0 }
    );
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        totalAmount,
        addItem,
        updateQuantity,
        updateTier,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used inside CartProvider');
  }
  return ctx;
}
