"use client";

import { ShoppingCart, X } from "lucide-react";
import { useState } from "react";
import ImageCard from "@/components/ImageCard";
import { formatCurrency, getPublicImageCode } from "@/lib/catalog-data";
import { getStorefrontProductName } from "@/lib/storefront-products";
import { useStorefront } from "@/components/StorefrontProvider";

export default function ImageGallery({ items = [], emptyMessage }) {
  const [selectedImage, setSelectedImage] = useState(null);
  const { addToCart } = useStorefront();

  if (!items.length) {
    return (
      <div className="rounded-[28px] border border-dashed border-[#f0dcc0] bg-[#fffaf3] p-16 text-center text-[#5c544d]">
        <p className="text-xl font-medium text-[#292522]">
          {emptyMessage || "No jewellery images available in this category yet."}
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((item) => (
          <ImageCard key={item.id} item={item} onOpen={setSelectedImage} />
        ))}
      </div>

      {selectedImage ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1713]/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-4xl overflow-hidden rounded-[30px] border border-[#f4e8d8] bg-white shadow-[0_30px_80px_rgba(6,6,6,0.2)]" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={() => setSelectedImage(null)}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-sm font-medium text-[#292522]"
            >
              <X className="h-5 w-5" />
            </button>
            <img src={selectedImage.imageUrl} alt={getStorefrontProductName(selectedImage)} className="max-h-[78vh] w-full object-cover" />
            <div className="flex flex-col gap-4 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xl font-semibold text-[#292522]">{getStorefrontProductName(selectedImage)}</p>
                <p className="text-sm text-[#5c544d]">{selectedImage.category} <span className="px-1">·</span> {getPublicImageCode(selectedImage)}</p>
                <p className="mt-2 text-base font-semibold text-[#7a5e36]">
                  Retail price: {Number(selectedImage.retailCost) > 0 ? formatCurrency(selectedImage.retailCost) : "Price unavailable"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => addToCart(selectedImage)}
                disabled={!Number.isFinite(Number(selectedImage.retailCost)) || Number(selectedImage.retailCost) <= 0}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#7a5e36] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#624a2b] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to cart
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
