"use client";

import { createContext, useContext, useState, useSyncExternalStore } from "react";
import { getStorefrontProductName } from "@/lib/storefront-products";

const StorefrontContext = createContext(null);
const cartStorageKey = "shoba-collection-cart-v1";
const legacyCartStorageKey = "aurelia-cart-v1";
const emptyCart = [];
const serverCartSnapshot = { items: emptyCart, loaded: false };
const cartListeners = new Set();
let cartSnapshot = null;
let storageListenerRegistered = false;

function isValidCartItem(item) {
  return item &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.imageUrl === "string" &&
    Number.isFinite(Number(item.retailCost)) &&
    Number(item.retailCost) > 0 &&
    Number.isSafeInteger(item.quantity) &&
    item.quantity > 0;
}

function readCartFromStorage() {
  try {
    const savedCart =
      window.localStorage.getItem(cartStorageKey) ||
      window.localStorage.getItem(legacyCartStorageKey);
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      if (Array.isArray(parsedCart)) {
        return { items: parsedCart.filter(isValidCartItem), loaded: true };
      }
    }
  } catch (error) {
    console.error("Unable to restore the saved shopping cart:", error);
  }
  return { items: emptyCart, loaded: true };
}

function getCartSnapshot() {
  if (typeof window === "undefined") return serverCartSnapshot;
  if (!cartSnapshot) cartSnapshot = readCartFromStorage();
  return cartSnapshot;
}

function notifyCartListeners() {
  cartListeners.forEach((listener) => listener());
}

function handleStorageChange(event) {
  if (event.key !== cartStorageKey && event.key !== legacyCartStorageKey) return;
  cartSnapshot = readCartFromStorage();
  notifyCartListeners();
}

function subscribeToCart(listener) {
  cartListeners.add(listener);
  if (typeof window !== "undefined" && !storageListenerRegistered) {
    window.addEventListener("storage", handleStorageChange);
    storageListenerRegistered = true;
  }
  return () => cartListeners.delete(listener);
}

function updateCart(update) {
  const current = getCartSnapshot();
  const next = { items: update(current.items), loaded: true };
  cartSnapshot = next;
  try {
    window.localStorage.setItem(cartStorageKey, JSON.stringify(next.items));
    window.localStorage.removeItem(legacyCartStorageKey);
  } catch (error) {
    console.error("Unable to save the shopping cart:", error);
  }
  notifyCartListeners();
}

export function StorefrontProvider({ children }) {
  const { items: cartItems, loaded: cartLoaded } = useSyncExternalStore(
    subscribeToCart,
    getCartSnapshot,
    () => serverCartSnapshot,
  );
  const [searchQuery, setSearchQuery] = useState("");

  function addToCart(item) {
    const retailCost = Number(item.retailCost);
    if (!item.id || !Number.isFinite(retailCost) || retailCost <= 0) return;

    const product = {
      id: String(item.id),
      name: getStorefrontProductName(item),
      imageUrl: item.imageUrl,
      imageCode: item.imageCode,
      category: item.category,
      retailCost,
    };

    updateCart((current) => {
      const existing = current.find((cartItem) => cartItem.id === product.id);
      if (!existing) return [...current, { ...product, quantity: 1 }];
      if (!Number.isSafeInteger(existing.quantity + 1)) return current;
      return current.map((cartItem) => (
        cartItem.id === product.id
          ? { ...product, quantity: cartItem.quantity + 1 }
          : cartItem
      ));
    });
  }

  function setQuantity(id, quantity) {
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    updateCart((current) => current.map((item) => (
      item.id === id ? { ...item, quantity } : item
    )));
  }

  function removeFromCart(id) {
    updateCart((current) => current.filter((item) => item.id !== id));
  }

  const cartCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const value = {
    cartItems,
    cartCount,
    cartLoaded,
    searchQuery,
    setSearchQuery,
    addToCart,
    setQuantity,
    removeFromCart,
  };

  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const context = useContext(StorefrontContext);
  if (!context) throw new Error("useStorefront must be used within a StorefrontProvider.");
  return context;
}
