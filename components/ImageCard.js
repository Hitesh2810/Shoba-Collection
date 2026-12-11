"use client";

import { ShoppingCart } from "lucide-react";
import { formatCurrency, getPublicImageCode } from "@/lib/catalog-data";
import { getStorefrontProductName } from "@/lib/storefront-products";
import { useStorefront } from "@/components/StorefrontProvider";

export default function ImageCard({ item, onOpen }) {
  const publicCode = getPublicImageCode(item);
  const productName = getStorefrontProductName(item);
  const retailCost = Number(item.retailCost);
  const hasRetailCost = Number.isFinite(retailCost) && retailCost > 0;
  const { addToCart } = useStorefront();

  return (
    <article className="group overflow-hidden rounded-[28px] border border-[#f0dcc0] bg-white shadow-[0_18px_45px_rgba(68,42,19,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_rgba(68,42,19,0.12)]">
      <button type="button" onClick={() => onOpen(item)} className="block w-full text-left">
        <div className="relative h-72 overflow-hidden">
          <img
            src={item.imageUrl}
            alt={productName}
            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1d1714]/55 via-transparent to-transparent" />
        </div>
        <div className="space-y-1 bg-white px-4 pb-2 pt-4">
          <p className="text-lg font-semibold tracking-wide text-[#292522]">{productName}</p>
          <p className="text-sm text-[#5c544d]">{item.category} <span className="px-1">·</span> {publicCode}</p>
        </div>
      </button>
      <div className="flex items-center justify-between gap-3 bg-white px-4 pb-4 pt-2">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8a7d73]">Retail price</p>
          <p className="mt-1 text-base font-semibold text-[#7a5e36]">
            {hasRetailCost ? formatCurrency(retailCost) : "Price unavailable"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(item)}
          disabled={!hasRetailCost}
          aria-label={`Add ${productName} to cart`}
          className="inline-flex items-center gap-2 rounded-full bg-[#7a5e36] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#624a2b] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <ShoppingCart className="h-4 w-4" />
          <span>Add to cart</span>
        </button>
      </div>
    </article>
  );
}
