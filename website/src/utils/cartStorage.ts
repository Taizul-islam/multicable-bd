import { siteConfig } from "@/config/siteConfig";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  devices?: string;
  duration?: string;
  quantity: number;
  appCount?: number;
  trial_days?: number;
}

const STORAGE_KEY = siteConfig.storageKeys.cart;

export function getCartItems(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch {
    // Fallback on error
  }
  return [];
}

export function saveCartItems(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event("tbox_cart_change"));
  } catch {
    // Storage fail fallback
  }
}

export function addToCart(newItem: Omit<CartItem, "quantity"> & { quantity?: number }): CartItem[] {
  const current = getCartItems();
  const existingIdx = current.findIndex((item) => item.id === newItem.id);

  let updated: CartItem[];
  if (existingIdx !== -1) {
    updated = current.map((item, idx) =>
      idx === existingIdx
        ? { ...item, quantity: item.quantity + (newItem.quantity || 1) }
        : item
    );
  } else {
    updated = [
      ...current,
      {
        ...newItem,
        quantity: newItem.quantity || 1,
        appCount: newItem.appCount || 0,
      },
    ];
  }

  saveCartItems(updated);
  return updated;
}

export function removeFromCart(id: string): CartItem[] {
  const current = getCartItems();
  const updated = current.filter((item) => item.id !== id);
  saveCartItems(updated);
  return updated;
}

export function updateCartQuantity(id: string, delta: number): CartItem[] {
  const current = getCartItems();
  const updated = current
    .map((item) => {
      if (item.id === id) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : null;
      }
      return item;
    })
    .filter(Boolean) as CartItem[];

  saveCartItems(updated);
  return updated;
}

export function updateCartAppCount(id: string, delta: number): CartItem[] {
  const current = getCartItems();
  const updated = current.map((item) => {
    if (item.id === id) {
      const newApp = Math.max(0, (item.appCount || 0) + delta);
      return { ...item, appCount: newApp };
    }
    return item;
  });

  saveCartItems(updated);
  return updated;
}

export function getCartTotalCount(): number {
  const items = getCartItems();
  return items.reduce((acc, item) => acc + item.quantity, 0);
}

export function clearCart(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event("tbox_cart_change"));
  } catch {
    //
  }
}
