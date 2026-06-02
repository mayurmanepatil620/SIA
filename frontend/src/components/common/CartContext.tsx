import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadCoupons, priceToNumber, type Coupon, type ManagedCourse } from "@/utils/contentStore";
import {
  convertUsdAmount,
  formatAmount,
  getDefaultCurrency,
  localizePriceLabel,
  resolveCurrency,
  type CurrencyCode,
} from "@/utils/pricing";

export type CartItem = {
  id: string;
  title: string;
  priceLabel: string;
  usdUnitPrice: number;
  quantity: number;
  imageUrl?: string;
};

type CartContextValue = {
  items: CartItem[];
  addToCart: (course: ManagedCourse) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  discount: number;
  total: number;
  currency: CurrencyCode;
  subtotalLabel: string;
  discountLabel: string;
  totalLabel: string;
  couponCode: string;
  applyCoupon: (value: string) => { ok: boolean; message: string };
};

const CartContext = createContext<CartContextValue | null>(null);

function loadItems() {
  if (typeof window === "undefined") return [] as CartItem[];
  try {
    const raw = window.localStorage.getItem("sia-cart");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function loadCouponCode() {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem("sia-cart-coupon") ?? "";
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => loadItems());
  const [couponCode, setCouponCode] = useState(() => loadCouponCode());
  const [currency, setCurrency] = useState<CurrencyCode>(() => getDefaultCurrency());

  useEffect(() => {
    let active = true;
    resolveCurrency().then((nextCurrency) => {
      if (active) setCurrency(nextCurrency);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("sia-cart", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("sia-cart-coupon", couponCode);
  }, [couponCode]);

  const coupons = useMemo<Coupon[]>(() => loadCoupons(), [couponCode]);
  const matchedCoupon = coupons.find(
    (coupon) => coupon.code.toLowerCase() === couponCode.toLowerCase(),
  );

  const subtotalUsd = items.reduce((sum, item) => sum + item.usdUnitPrice * item.quantity, 0);
  const discount = matchedCoupon
    ? matchedCoupon.type === "percent"
      ? (subtotalUsd * matchedCoupon.discount) / 100
      : Math.min(subtotalUsd, matchedCoupon.discount)
    : 0;
  const total = Math.max(0, subtotalUsd - discount);

  const subtotal = convertUsdAmount(subtotalUsd, currency);
  const discountLocalized = convertUsdAmount(discount, currency);
  const totalLocalized = convertUsdAmount(total, currency);

  const value: CartContextValue = {
    items,
    addToCart: (course) => {
      const unitPrice = priceToNumber(course.price);
      setItems((previous) => {
        const found = previous.find((item) => item.id === course.id);
        if (found) {
          return previous.map((item) =>
            item.id === course.id ? { ...item, quantity: Math.min(9, item.quantity + 1) } : item,
          );
        }
        return [
          ...previous,
          {
            id: course.id,
            title: course.title,
              priceLabel: localizePriceLabel(course.price, currency),
              usdUnitPrice: unitPrice,
            quantity: 1,
              imageUrl: course.imageDataUrl || course.imageUrl,
          },
        ];
      });
    },
    removeFromCart: (id) => setItems((previous) => previous.filter((item) => item.id !== id)),
    updateQty: (id, qty) => {
      const normalized = Math.max(1, Math.min(9, qty));
      setItems((previous) =>
        previous.map((item) => (item.id === id ? { ...item, quantity: normalized } : item)),
      );
    },
    clearCart: () => setItems([]),
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discount: discountLocalized,
    total: totalLocalized,
    currency,
    subtotalLabel: formatAmount(subtotal, currency),
    discountLabel: formatAmount(discountLocalized, currency),
    totalLabel: formatAmount(totalLocalized, currency),
    couponCode,
    applyCoupon: (value) => {
      const normalized = value.trim().toUpperCase();
      const found = loadCoupons().find((coupon) => coupon.code.toUpperCase() === normalized);
      if (!found) return { ok: false, message: "Invalid coupon code" };
      setCouponCode(normalized);
      return { ok: true, message: `Coupon ${normalized} applied` };
    },
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside CartProvider");
  }
  return context;
}
