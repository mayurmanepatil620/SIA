import { useState } from "react";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { AnimatedPage } from "@/components/common/AnimatedPage";
import { useCart } from "@/components/common/CartContext";

export default function CartPage() {
  const {
    items,
    removeFromCart,
    updateQty,
    subtotalLabel,
    discountLabel,
    totalLabel,
    applyCoupon,
    clearCart,
  } =
    useCart();
  const [couponInput, setCouponInput] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [purchased, setPurchased] = useState(false);

  return (
    <AnimatedPage>
      <section className="section-odd pt-32 pb-16">
        <div className="sia-container">
          <h1 className="sia-h1">Your Cart</h1>
          {items.length === 0 ? (
            <div className="mt-8 sia-card text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-primary/70" />
              <p className="mt-3 text-muted-foreground">
                Your cart is empty. Add a course to continue.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
              <div className="space-y-4">
                {items.map((item) => (
                  <article
                    key={item.id}
                    className="sia-card flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <h2 className="font-display text-2xl text-primary">{item.title}</h2>
                      <p className="text-sm text-muted-foreground">{item.priceLabel}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="rounded-full border border-border p-2"
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        aria-label="Decrease quantity"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold text-primary">
                        {item.quantity}
                      </span>
                      <button
                        className="rounded-full border border-border p-2"
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        aria-label="Increase quantity"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                      <button
                        className="ml-2 rounded-full border border-border p-2 text-muted-foreground hover:text-primary"
                        onClick={() => removeFromCart(item.id)}
                        aria-label="Remove from cart"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <aside className="sia-card h-fit space-y-4">
                <h3 className="sia-h3">Checkout Summary</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between">
                    <span>Subtotal</span>
                    <span className="font-medium text-foreground">{subtotalLabel}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Discount</span>
                    <span className="font-medium text-foreground">- {discountLabel}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2 text-base">
                    <span className="font-semibold text-primary">Total</span>
                    <span className="font-semibold text-primary">{totalLabel}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <input
                    value={couponInput}
                    onChange={(event) => setCouponInput(event.target.value)}
                    placeholder="Coupon code"
                    className="h-11 w-full rounded-xl border border-input bg-card px-4 text-sm"
                  />
                  <button
                    type="button"
                    className="sia-button-outline w-full"
                    onClick={() => {
                      const result = applyCoupon(couponInput);
                      setMessage({ ok: result.ok, text: result.message });
                    }}
                  >
                    Apply Coupon
                  </button>
                </div>
                {message ? (
                  <p className={`text-xs ${message.ok ? "text-primary" : "text-destructive"}`}>
                    {message.text}
                  </p>
                ) : null}
                <button
                  type="button"
                  className="sia-button-primary w-full"
                  onClick={() => {
                    setPurchased(true);
                    clearCart();
                  }}
                >
                  Purchase Now
                </button>
                {purchased ? (
                  <p className="rounded-xl bg-purple-pale p-3 text-sm text-primary">
                    Purchase successful. A confirmation email will follow.
                  </p>
                ) : null}
              </aside>
            </div>
          )}
        </div>
      </section>
    </AnimatedPage>
  );
}
