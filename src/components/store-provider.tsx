"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartLine, Product } from "@/types/commerce";
import { getProductPrice } from "@/lib/pricing";
import { ACCOUNT_TOKEN_KEY, isCustomerLoggedIn } from "@/lib/account";
import { promptSignIn } from "@/lib/sign-in-prompt";
import { ORDER_EMAILS_KEY } from "@/lib/orders";
import { firstImage, productImages } from "@/lib/product-image";

const CART_KEY = "sonaro_cart_v1";
const WISHLIST_KEY = "sonaro_wishlist_v1";
const COUPON_KEY = "sonaro_coupon_v1";
export const MAX_LINE_QUANTITY = 10;
const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

/** Highest quantity a customer may order of one piece: min(10, stock). */
export function maxQuantityFor(stock: number | undefined) {
  if (stock === undefined || !Number.isFinite(stock)) return MAX_LINE_QUANTITY;
  return Math.max(0, Math.min(MAX_LINE_QUANTITY, Math.floor(stock)));
}

function clampQuantity(quantity: number, stock: number | undefined) {
  const limit = maxQuantityFor(stock);
  const safe = Number.isFinite(quantity) ? Math.floor(quantity) : 1;
  // A sold-out line keeps quantity 1; it is flagged as unavailable instead.
  return Math.max(1, Math.min(safe, limit || 1));
}

interface StoreContextValue {
  cart: CartLine[];
  wishlist: number[];
  cartCount: number;
  subtotal: number;
  couponCode: string;
  addToCart: (product: Product, quantity?: number) => boolean;
  removeFromCart: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  toggleWishlist: (productId: number) => void;
  isWishlisted: (productId: number) => boolean;
  clearCart: () => void;
  forgetLocalData: () => void;
  /**
   * Removes only lines that are no longer sold (missing from the catalogue or
   * out of stock). Resolves to the number removed, or null if the catalogue
   * could not be checked (the bag is left untouched in that case).
   */
  removeUnavailableItems: () => Promise<number | null>;
  setCouponCode: (code: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

/** A plain text value (the coupon is saved as text, not JSON). */
function readText(key: string): string {
  try {
    const value = window.localStorage.getItem(key) ?? "";
    // Older saves may hold a JSON string ("\"CODE\"").
    return value.startsWith('"') ? String(JSON.parse(value)) : value;
  } catch {
    return "";
  }
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface CatalogCartProduct {
  id: number;
  slug: string;
  name: string;
  purity: CartLine["purity"];
  images: Array<{ path: string }>;
  stock_quantity?: number;
  pricing: { total: number };
}

async function reconcileCartWithCatalog(productIds: number[]) {
  if (!API_URL || !productIds.length) return null;

  try {
    const ids = Array.from(new Set(productIds)).join(",");
    const response = await fetch(`${API_URL}/api/products?ids=${ids}&per_page=60`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(4000),
    });
    // Only a successful response proves a product is gone; otherwise keep the bag.
    if (!response.ok) return null;
    const payload = (await response.json()) as { data?: CatalogCartProduct[] };
    if (!Array.isArray(payload.data)) return null;
    return new Map(payload.data.map((product) => [product.id, product]));
  } catch {
    // Keep the saved bag intact if the API is temporarily unreachable.
    return null;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartLine[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [couponCode, setCouponCode] = useState("");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const storageRead = window.setTimeout(() => {
      const storedCart = readStorage<unknown>(CART_KEY, []);
      const savedCart = Array.isArray(storedCart) ? (storedCart as CartLine[]) : [];
      setCart(savedCart.map((line) => ({
        ...line,
        quantity: clampQuantity(line.quantity, line.stock),
      })));
      setWishlist(readStorage<number[]>(WISHLIST_KEY, []));
      setCouponCode(readText(COUPON_KEY));
      setHydrated(true);

      const customerToken = window.localStorage.getItem(ACCOUNT_TOKEN_KEY);
      if (customerToken && API_URL) {
        fetch(`${API_URL}/api/cart`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${customerToken}`,
          },
        })
          .then((res) => (res.ok ? res.json() : null))
          .then((payload) => {
            if (payload && Array.isArray(payload.cart) && payload.cart.length > 0) {
              setCart(
                payload.cart.map((line: {
                  productId: number;
                  slug: string;
                  name: string;
                  image: string;
                  price: number;
                  purity: CartLine["purity"];
                  quantity: number;
                  stock?: number;
                }) => ({
                  productId: line.productId,
                  slug: line.slug,
                  name: line.name,
                  image: line.image,
                  price: line.price,
                  purity: line.purity,
                  quantity: clampQuantity(line.quantity, line.stock),
                  stock: line.stock,
                }))
              );
            } else if (savedCart.length > 0) {
              fetch(`${API_URL}/api/cart/sync`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Accept: "application/json",
                  Authorization: `Bearer ${customerToken}`,
                },
                body: JSON.stringify({
                  items: savedCart.map((l) => ({ productId: l.productId, quantity: l.quantity })),
                }),
              }).catch(() => undefined);
            }
          })
          .catch(() => undefined);
      } else if (savedCart.length) {
        void reconcileCartWithCatalog(savedCart.map((line) => line.productId)).then((catalog) => {
          if (!catalog) return;

          setCart((current) => current.flatMap((line) => {
            const product = catalog.get(line.productId);
            // Only a product that is gone leaves the bag; one without a photo shows the placeholder.
            if (!product) return [];

            return [{
              ...line,
              slug: product.slug,
              name: product.name,
              image: productImages(product.images)[0],
              price: product.pricing.total,
              purity: product.purity,
              stock: product.stock_quantity ?? line.stock,
              quantity: clampQuantity(line.quantity, product.stock_quantity ?? line.stock),
            }];
          }));
        });
      }
    }, 0);
    return () => window.clearTimeout(storageRead);
  }, []);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (hydrated) {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (hydrated) window.localStorage.setItem(COUPON_KEY, couponCode);
  }, [couponCode, hydrated]);

  const addToCart = useCallback((product: Product, quantity = 1): boolean => {
    const token = typeof window !== "undefined" ? window.localStorage.getItem(ACCOUNT_TOKEN_KEY) : null;
    if (!token) {
      import("sweetalert2").then(({ default: Swal }) => {
        Swal.fire({
          title: "Login Required",
          text: "Please sign in or create an account to add items to your shopping bag.",
          icon: "info",
          showCancelButton: true,
          confirmButtonText: "Sign In / Register",
          cancelButtonText: "Continue Browsing",
          confirmButtonColor: "#201611",
          cancelButtonColor: "#7a6a5d",
          background: "#ffffff",
          color: "#201611",
          iconColor: "#a87932",
          customClass: {
            popup: "premium-login-modal",
          },
        }).then((result) => {
          if (result.isConfirmed) {
            const next = window.location.pathname + window.location.search;
            window.location.href = `/account?next=${encodeURIComponent(next)}`;
          }
        });
      });
      return false;
    }

    const price = getProductPrice(product).total;
    const addQty = Math.max(quantity, 1);

    setCart((current) => {
      const existing = current.find((line) => line.productId === product.id);
      if (existing) {
        return current.map((line) =>
          line.productId === product.id
            ? {
                ...line,
                stock: product.stock,
                quantity: clampQuantity(line.quantity + addQty, product.stock),
              }
            : line,
        );
      }
      return [
        ...current,
        {
          productId: product.id,
          slug: product.slug,
          name: product.name,
          image: firstImage(product.images),
          price,
          purity: product.purity,
          quantity: clampQuantity(addQty, product.stock),
          stock: product.stock,
        },
      ];
    });

    if (API_URL) {
      fetch(`${API_URL}/api/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          product_id: product.id,
          quantity: addQty,
        }),
      }).catch(() => undefined);
    }

    return true;
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((current) =>
      current.filter((line) => line.productId !== productId),
    );

    const token = typeof window !== "undefined" ? window.localStorage.getItem(ACCOUNT_TOKEN_KEY) : null;
    if (token && API_URL) {
      fetch(`${API_URL}/api/cart/${productId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => undefined);
    }
  }, []);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    if (quantity < 1) return;
    setCart((current) =>
      current.map((line) =>
        line.productId === productId
          ? { ...line, quantity: clampQuantity(quantity, line.stock) }
          : line,
      ),
    );

    const token = typeof window !== "undefined" ? window.localStorage.getItem(ACCOUNT_TOKEN_KEY) : null;
    if (token && API_URL) {
      fetch(`${API_URL}/api/cart/${productId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      }).catch(() => undefined);
    }
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode("");

    const token = typeof window !== "undefined" ? window.localStorage.getItem(ACCOUNT_TOKEN_KEY) : null;
    if (token && API_URL) {
      fetch(`${API_URL}/api/cart`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      }).catch(() => undefined);
    }
  }, []);

  /**
   * Signing out on a shared device: forget the bag, coupon, wishlist and order emails kept in this
   * browser, so the next person neither sees them nor gets them copied into their account. The bag
   * saved on the account itself is kept for when that customer signs in again.
   */
  const forgetLocalData = useCallback(() => {
    setCart([]);
    setCouponCode("");
    setWishlist([]);
    try {
      [CART_KEY, COUPON_KEY, WISHLIST_KEY, ORDER_EMAILS_KEY].forEach((key) => window.localStorage.removeItem(key));
    } catch {
      // Storage blocked: nothing was kept there either.
    }
  }, []);

  const removeUnavailableItems = useCallback(async () => {
    const catalog = await reconcileCartWithCatalog(cart.map((line) => line.productId));
    if (!catalog) return null;
    const unavailable = new Set(
      cart
        .filter((line) => {
          const product = catalog.get(line.productId);
          return !product || (product.stock_quantity ?? 1) <= 0;
        })
        .map((line) => line.productId),
    );
    if (unavailable.size) {
      setCart((current) => current.filter((line) => !unavailable.has(line.productId)));
    }
    return unavailable.size;
  }, [cart]);

  const toggleWishlist = useCallback((productId: number) => {
    // Liking a piece is for signed-in customers; others are asked to sign in first.
    if (!isCustomerLoggedIn()) {
      void promptSignIn("Sign in to save pieces to your wishlist.");
      return;
    }
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }, []);

  const value = useMemo<StoreContextValue>(
    () => ({
      cart,
      wishlist,
      cartCount: cart.reduce((count, line) => count + line.quantity, 0),
      subtotal: cart.reduce(
        (total, line) => total + line.price * line.quantity,
        0,
      ),
      couponCode,
      addToCart,
      removeFromCart,
      setQuantity,
      toggleWishlist,
      isWishlisted: (productId) => wishlist.includes(productId),
      clearCart,
      forgetLocalData,
      removeUnavailableItems,
      setCouponCode,
    }),
    [
      addToCart,
      cart,
      clearCart,
      forgetLocalData,
      couponCode,
      removeFromCart,
      removeUnavailableItems,
      setQuantity,
      toggleWishlist,
      wishlist,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
