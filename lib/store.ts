"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Product } from "./data";

export type CartItem = Product & { quantity: number };

type CartState = {
  items: CartItem[];
  add: (product: Product) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(persist((set) => ({
  items: [],
  add: (product) => set((state) => {
    const existing = state.items.find((item) => item.id === product.id);
    return { items: existing ? state.items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...state.items, { ...product, quantity: 1 }] };
  }),
  remove: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  setQuantity: (id, quantity) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, quantity: Number.isFinite(quantity) ? Math.max(1, Math.trunc(quantity)) : item.quantity } : item) })),
  clear: () => set({ items: [] }),
}), { name: "tdcj-cart" }));
