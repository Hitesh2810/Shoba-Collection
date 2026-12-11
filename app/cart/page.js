"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import StorefrontHeader from "@/components/StorefrontHeader";
import { useStorefront } from "@/components/StorefrontProvider";
import { formatCurrency } from "@/lib/catalog-data";

export default function CartPage() {
  const { cartItems, cartLoaded, setQuantity, removeFromCart } = useStorefront();
  const totalCents = cartItems.reduce(
    (total, item) => total + Math.round(Number(item.retailCost) * 100) * item.quantity,
    0,
  );

  return (
    <main className="min-h-screen bg-[#FFFDF8] text-[#292522]">
      <StorefrontHeader />
      <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <Link
          href="/#collection"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#7a5e36] transition hover:text-[#624a2b]"
        >
          <ArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#7a5e36]">Shoba Collection</p>
            <h1 className="mt-2 text-3xl font-semibold text-[#292522] sm:text-4xl">Your shopping cart</h1>
          </div>
          {cartLoaded && cartItems.length > 0 ? (
            <p className="text-sm text-[#5c544d]">
              {cartItems.reduce((total, item) => total + item.quantity, 0)} items
            </p>
          ) : null}
        </div>

        {!cartLoaded ? (
          <div className="mt-8 rounded-[28px] border border-dashed border-[#f0dcc0] bg-[#fffaf3] p-12 text-center text-[#5c544d]">
            Loading your cart...
          </div>
        ) : cartItems.length === 0 ? (
          <div className="mt-8 rounded-[28px] border border-dashed border-[#f0dcc0] bg-[#fffaf3] px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#fff0e3] text-[#7a5e36]">
              <ShoppingBag className="h-6 w-6" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-[#292522]">Your cart is waiting for something lovely.</h2>
            <p className="mt-2 text-sm text-[#5c544d]">Explore the collection and add your favourite pieces.</p>
            <Link
              href="/#collection"
              className="mt-6 inline-flex rounded-full bg-[#7a5e36] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#624a2b]"
            >
              Browse collection
            </Link>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
            <div className="space-y-4">
              {cartItems.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-[24px] border border-[#f0dcc0] bg-white p-4 shadow-[0_12px_35px_rgba(68,42,19,0.06)] sm:flex-row sm:items-center"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="h-36 w-full rounded-[18px] object-cover sm:h-28 sm:w-28"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-lg font-semibold text-[#292522]">{item.name}</p>
                    <p className="mt-1 text-sm text-[#5c544d]">
                      {item.category} <span className="px-1">·</span> {item.imageCode}
                    </p>
                    <p className="mt-3 text-sm font-semibold text-[#7a5e36]">
                      {formatCurrency(item.retailCost)} each
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="inline-flex items-center rounded-full border border-[#f0dcc0] bg-[#fffaf3] p-1">
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        aria-label={`Decrease ${item.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a5e36] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-9 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(item.id, item.quantity + 1)}
                        aria-label={`Increase ${item.name} quantity`}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#7a5e36] transition hover:bg-white"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <p className="font-semibold text-[#292522]">
                        {formatCurrency(Math.round(Number(item.retailCost) * 100) * item.quantity / 100)}
                      </p>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        aria-label={`Remove ${item.name} from cart`}
                        className="rounded-full p-2 text-[#9a6d60] transition hover:bg-[#fff0ed]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <aside className="h-fit rounded-[24px] border border-[#f0dcc0] bg-gradient-to-br from-[#fff7eb] via-white to-[#f9ebf0] p-6 shadow-[0_15px_40px_rgba(68,42,19,0.07)]">
              <h2 className="text-lg font-semibold text-[#292522]">Order summary</h2>
              <div className="mt-5 flex items-center justify-between border-b border-[#f0dcc0] pb-4 text-sm text-[#5c544d]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#292522]">{formatCurrency(totalCents / 100)}</span>
              </div>
              <p className="mt-4 text-xs leading-5 text-[#756b63]">
                Shipping and any applicable taxes will be confirmed when your order is arranged.
              </p>
              <p className="mt-5 text-xs text-[#8a7d73]">Prices shown in Indian Rupees (INR).</p>
            </aside>
          </div>
        )}
      </section>
    </main>
  );
}
