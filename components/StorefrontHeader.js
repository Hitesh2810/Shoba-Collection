"use client";

import Link from "next/link";
import { Home, Search, ShoppingCart, Star, X } from "lucide-react";
import { useStorefront } from "@/components/StorefrontProvider";

function SearchBox({ mobile = false }) {
  const { searchQuery, setSearchQuery } = useStorefront();

  return (
    <div className={`flex items-center gap-2 rounded-full border border-[#f0dcc0] bg-white/90 px-3 py-2 shadow-[0_8px_24px_rgba(83,59,35,0.06)] ${mobile ? "w-full" : "w-64 xl:w-72"}`}>
      <Search className="h-4 w-4 shrink-0 text-[#7a5e36]" />
      <input
        type="search"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder="Search jewellery"
        aria-label="Search products by name, product code, or category"
        className="min-w-0 flex-1 border-none bg-transparent text-sm text-[#292522] outline-none placeholder:text-[#8a7d73]"
      />
      {searchQuery ? (
        <button
          type="button"
          onClick={() => setSearchQuery("")}
          aria-label="Clear product search"
          className="rounded-full p-1 text-[#7a5e36] transition hover:bg-[#fff7eb]"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

function CartLink() {
  const { cartCount } = useStorefront();

  return (
    <Link
      href="/cart"
      aria-label={`Shopping cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}
      className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#f0dcc0] bg-white text-[#7a5e36] transition hover:border-[#d4af66] hover:bg-[#fff7eb]"
    >
      <ShoppingCart className="h-5 w-5" />
      {cartCount > 0 ? (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#d4af66] px-1 text-[10px] font-bold text-[#292522]">
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      ) : null}
    </Link>
  );
}

export default function StorefrontHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-[#f0dcc0] bg-[#fffdf8]/95 shadow-[0_8px_30px_rgba(83,59,35,0.04)] backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-3" aria-label="Aurelia Atelier home">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#f8dde5] via-[#fff7eb] to-[#d4af66] shadow-sm">
              <Star className="h-5 w-5 text-[#7a5e36]" />
            </div>
            <div>
              <p className="text-base font-semibold tracking-[0.2em] text-[#292522] sm:text-lg">AURELIA</p>
              <p className="text-[10px] uppercase tracking-[0.35em] text-[#7a5e36]">atelier</p>
            </div>
          </Link>

          <nav className="hidden items-center gap-6 text-sm font-medium text-[#584f49] xl:flex">
            <Link href="/#collection" className="transition hover:text-[#7a5e36]">Collection</Link>
            <Link href="/#featured" className="transition hover:text-[#7a5e36]">Featured</Link>
            <Link href="/#about" className="transition hover:text-[#7a5e36]">About</Link>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              aria-label="Home"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#f0dcc0] bg-white text-[#7a5e36] transition hover:border-[#d4af66] hover:bg-[#fff7eb]"
            >
              <Home className="h-4 w-4" />
            </Link>
            <div className="hidden sm:block">
              <SearchBox />
            </div>
            <CartLink />
          </div>
        </div>

        <div className="mt-3 sm:hidden">
          <SearchBox mobile />
        </div>

        <nav className="mt-3 flex items-center justify-center gap-6 text-xs font-medium text-[#584f49] xl:hidden">
          <Link href="/#collection" className="transition hover:text-[#7a5e36]">Collection</Link>
          <Link href="/#featured" className="transition hover:text-[#7a5e36]">Featured</Link>
          <Link href="/#about" className="transition hover:text-[#7a5e36]">About</Link>
        </nav>
      </div>
    </header>
  );
}
