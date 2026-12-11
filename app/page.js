"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, Sparkles, Star } from "lucide-react";
import ImageGallery from "@/components/ImageGallery";
import StorefrontHeader from "@/components/StorefrontHeader";
import { useStorefront } from "@/components/StorefrontProvider";
import { categoryCatalog } from "@/lib/catalog-data";
import { getStorefrontProductSearchText } from "@/lib/storefront-products";

function ProductSectionContent({ isLoading, error, items, emptyMessage }) {
  if (isLoading && !items.length) {
    return (
      <div className="rounded-[28px] border border-dashed border-[#f0dcc0] bg-[#fffaf3] p-12 text-center text-[#5c544d]">
        Loading jewellery collection…
      </div>
    );
  }
  if (error && !items.length) {
    return (
      <div role="alert" className="rounded-[28px] border border-[#f0dcc0] bg-[#fffaf3] p-12 text-center text-[#5c544d]">
        {error}
      </div>
    );
  }
  return <ImageGallery items={items} emptyMessage={emptyMessage} />;
}

export default function HomePage() {
  const [category, setCategory] = useState("All");
  const [images, setImages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const { searchQuery } = useStorefront();

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    const loadImages = async () => {
      try {
        const response = await fetch("/api/images?page=1&pageSize=10000", {
          cache: "no-store",
          signal: controller.signal,
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load the jewellery collection.");
        if (active && Array.isArray(data.items)) {
          setImages(data.items);
          setLoadError("");
        }
      } catch (error) {
        if (active && error.name !== "AbortError") {
          setLoadError(error.message || "Unable to load the jewellery collection.");
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    const intervalId = window.setInterval(loadImages, 30000);
    window.addEventListener("focus", loadImages);
    loadImages();

    return () => {
      active = false;
      controller.abort();
      window.clearInterval(intervalId);
      window.removeEventListener("focus", loadImages);
    };
  }, []);

  const filteredImages = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    return images.filter((image) => {
      const matchesCategory = category === "All" || image.category === category;
      const matchesQuery =
        !normalized || getStorefrontProductSearchText(image).includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [category, images, searchQuery]);

  const featuredImages = filteredImages.slice(0, 3);
  const emptyMessage = searchQuery.trim()
    ? `No jewellery matches “${searchQuery.trim()}”. Try another name, product code, or category.`
    : "No jewellery images available in this category yet.";

  return (
    <main className="min-h-screen bg-[#FFFDF8] text-[#292522]">
      <StorefrontHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(244,205,222,0.45),transparent_25%),radial-gradient(circle_at_bottom_right,_rgba(212,175,102,0.18),transparent_30%)]" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-10 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-24">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#f0dcc0] bg-white px-3 py-1.5 text-xs font-medium uppercase tracking-[0.2em] text-[#7a5e36] shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Curated Craftsmanship
            </div>
            <h1 className="text-4xl font-semibold tracking-tight text-[#292522] sm:text-5xl lg:text-6xl">
              Discover Our Jewellery Collection
            </h1>
            <p className="mt-5 text-lg text-[#5c544d]">
              Explore timeless designs, beautiful details and elegant collections.
            </p>
            <a
              href="#collection"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#7a5e36] px-6 py-3 text-sm font-medium text-white shadow-[0_12px_30px_rgba(83,59,35,0.16)] transition hover:bg-[#624a2b]"
            >
              Explore collection
              <ArrowDown className="h-4 w-4" />
            </a>
          </div>

          <div className="relative w-full max-w-xl">
            <div className="rounded-[32px] border border-[#f1e3d1] bg-gradient-to-br from-[#fff7eb] via-[#fffdf8] to-[#f9ebf0] p-4 shadow-[0_30px_90px_rgba(83,59,35,0.12)]">
              <div className="overflow-hidden rounded-[28px]">
                <img
                  src="https://images.unsplash.com/photo-1617038220319-276d3cfab638?auto=format&fit=crop&w=1200&q=80"
                  alt="Luxury jewellery showcase"
                  className="h-[480px] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="featured" className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#7a5e36]">Aurelia highlights</p>
          <h2 className="mt-2 text-3xl font-semibold text-[#292522]">Featured pieces</h2>
        </div>
        <ProductSectionContent
          isLoading={isLoading}
          error={loadError}
          items={featuredImages}
          emptyMessage={searchQuery.trim() ? "No featured pieces match your search." : emptyMessage}
        />
      </section>

      <section id="collection" className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#7a5e36]">Curated selection</p>
            <h2 className="mt-2 text-3xl font-semibold text-[#292522]">Explore the collection</h2>
          </div>
        </div>

        <div className="mb-8 flex flex-wrap gap-3">
          {categoryCatalog.map((categoryItem) => (
            <button
              key={categoryItem.id}
              type="button"
              onClick={() => setCategory(categoryItem.name)}
              className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                category === categoryItem.name
                  ? "border-[#d4af66] bg-[#fff7eb] text-[#362f2a] shadow-md"
                  : "border-[#f0dcc0] bg-white text-[#5c544d] hover:border-[#d4af66] hover:text-[#292522]"
              }`}
            >
              {categoryItem.name}
            </button>
          ))}
        </div>

        <ProductSectionContent
          isLoading={isLoading}
          error={loadError}
          items={filteredImages}
          emptyMessage={emptyMessage}
        />
      </section>

      <footer id="about" className="border-t border-[#f0dcc0] bg-[#fff7eb]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-8 text-sm text-[#5c544d] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#f8dde5] to-[#d4af66] text-[#362f2a]">
              <Star className="h-4 w-4" />
            </div>
            <p className="font-semibold text-[#292522]">AURELIA Atelier</p>
          </div>
          <p>Timeless pieces, thoughtfully crafted.</p>
        </div>
      </footer>
    </main>
  );
}
