"use client";

import { useEffect, useMemo, useState } from "react";
import { Image as ImageIcon, PencilLine, Search, Trash2 } from "lucide-react";
import { categoryCatalog, formatCurrency } from "@/lib/catalog-data";

export default function ImageManager() {
  const [images, setImages] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [actionId, setActionId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    async function loadImages() {
      setLoading(true);
      setError("");
      const query = new URLSearchParams({ category, search, page: String(page) });
      try {
        const response = await fetch(`/api/images?${query.toString()}`);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load images.");
        setImages(data.items || []);
        setTotal(data.total || 0);
      } catch (loadError) {
        setError(loadError.message || "Unable to load images.");
      } finally {
        setLoading(false);
      }
    }

    loadImages();
  }, [category, search, page]);

  useEffect(() => {
    async function loadSuppliers() {
      try {
        const response = await fetch("/api/suppliers", { cache: "no-store" });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load suppliers.");
        setSuppliers(data.items || []);
      } catch (loadError) {
        setError(loadError.message || "Unable to load suppliers.");
      }
    }

    loadSuppliers();
  }, []);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(total / 12)), [total]);

  async function handleDelete(id) {
    const confirmed = window.confirm("Delete this jewellery image?");
    if (!confirmed) return;
    setActionId(id);
    setError("");
    setMessage("");
    try {
      const response = await fetch(`/api/images?id=${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to delete image.");
      setImages((current) => current.filter((image) => image.id !== id));
      setTotal((current) => Math.max(0, current - 1));
      setEditing(null);
      setMessage("Image deleted successfully.");
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete image.");
    } finally {
      setActionId("");
    }
  }

  function startEditing(image) {
    setError("");
    setMessage("");
    setEditing({
      id: image.id,
      category: image.category,
      originalCost: image.originalCost ?? "",
      retailCost: image.retailCost ?? "",
      supplierId: image.supplierId ?? "",
    });
  }

  async function handleSaveEdit(event) {
    event.preventDefault();
    if (!editing) return;
    setActionId(editing.id);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/images", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to update image.");
      if (data.item) {
        setImages((current) => current.map((image) => (image.id === editing.id ? data.item : image)));
        setEditing(null);
        setMessage("Image details updated successfully.");
      }
    } catch (saveError) {
      setError(saveError.message || "Unable to update image.");
    } finally {
      setActionId("");
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-[#f0dcc0] bg-white p-5 shadow-[0_20px_50px_rgba(38,29,20,0.05)]">
        <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Inventory</p>
            <h3 className="mt-2 text-2xl font-semibold text-[#292522]">Manage jewellery images</h3>
          </div>
          <div className="rounded-full bg-[#fff7eb] px-3 py-1 text-sm font-medium text-[#7a5e36]">{total} records</div>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl border border-[#edb8a4] bg-[#fff2ec] px-3 py-2 text-sm text-[#7e4339]" role="alert">{error}</div>
        ) : null}
        {message ? (
          <div className="mb-4 rounded-2xl border border-[#bfdfc8] bg-[#edf9f1] px-3 py-2 text-sm text-[#345d46]" role="status">{message}</div>
        ) : null}

        <div className="grid gap-3 lg:grid-cols-[1.5fr_0.8fr_auto]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7a5e36]" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by product code"
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] py-3 pl-10 pr-4 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
            />
          </div>

          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
          >
            {categoryCatalog.map((item) => (
              <option key={item.id} value={item.name}>
                {item.name}
              </option>
            ))}
          </select>

          <button type="button" onClick={() => setPage(1)} className="rounded-2xl bg-[#fff7eb] px-4 py-3 font-medium text-[#292522]">
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <div className="rounded-[28px] border border-[#f0dcc0] bg-white p-8 text-center text-[#5c544d]">Loading images...</div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {images.map((image) => (
            <div key={image.id} className="overflow-hidden rounded-[28px] border border-[#f0dcc0] bg-white shadow-[0_16px_35px_rgba(68,42,19,0.08)]">
              <div className="relative h-56 overflow-hidden">
                <img src={image.imageUrl} alt={image.imageCode} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-lg font-semibold text-[#292522]">{image.imageCode}</p>
                  <span className="rounded-full bg-[#fff7eb] px-2 py-1 text-[10px] uppercase tracking-[0.18em] text-[#7a5e36]">{image.category}</span>
                </div>

                {editing?.id === image.id ? (
                  <form onSubmit={handleSaveEdit} className="space-y-3">
                    <label className="block text-xs font-medium text-[#5c544d]">
                      Category
                      <select
                        value={editing.category}
                        onChange={(event) => setEditing((current) => ({ ...current, category: event.target.value }))}
                        className="mt-1 w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-3 py-2.5 text-sm text-[#292522] outline-none focus:border-[#d4af66]"
                      >
                        {categoryCatalog.filter((item) => item.name !== "All").map((item) => (
                          <option key={item.id} value={item.name}>{item.name}</option>
                        ))}
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block text-xs font-medium text-[#5c544d]">
                        Original Cost
                        <input
                          type="number"
                          min="0.01"
                          max="9999999999.99"
                          step="0.01"
                          required
                          value={editing.originalCost}
                          onChange={(event) => setEditing((current) => ({ ...current, originalCost: event.target.value }))}
                          className="mt-1 w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-3 py-2.5 text-sm text-[#292522] outline-none focus:border-[#d4af66]"
                        />
                      </label>
                      <label className="block text-xs font-medium text-[#5c544d]">
                        Retail Cost
                        <input
                          type="number"
                          min="0.01"
                          max="9999999999.99"
                          step="0.01"
                          required
                          value={editing.retailCost}
                          onChange={(event) => setEditing((current) => ({ ...current, retailCost: event.target.value }))}
                          className="mt-1 w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-3 py-2.5 text-sm text-[#292522] outline-none focus:border-[#d4af66]"
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium text-[#5c544d]">
                      Supplier
                      <select
                        value={editing.supplierId}
                        onChange={(event) => setEditing((current) => ({ ...current, supplierId: event.target.value }))}
                        required
                        className="mt-1 w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-3 py-2.5 text-sm text-[#292522] outline-none focus:border-[#d4af66]"
                      >
                        <option value="">Select a supplier</option>
                        {suppliers.map((supplier) => (
                          <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                        ))}
                      </select>
                    </label>
                    <div className="flex gap-2">
                      <button type="submit" disabled={actionId === image.id} className="flex-1 rounded-2xl bg-gradient-to-r from-[#d4af66] to-[#f8dde5] px-3 py-2.5 text-sm font-semibold text-[#292522] disabled:opacity-70">
                        {actionId === image.id ? "Saving..." : "Save changes"}
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className="rounded-2xl border border-[#f0dcc0] px-3 py-2.5 text-sm font-medium text-[#5c544d]">
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <div className="grid grid-cols-2 gap-2 text-sm text-[#5c544d]">
                      <div className="rounded-2xl bg-[#fffaf3] p-2">
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-[#7a5e36]">Original Cost</span>
                        <span className="mt-1 block font-medium text-[#292522]">{formatCurrency(image.originalCost)}</span>
                      </div>
                      <div className="rounded-2xl bg-[#fffaf3] p-2">
                        <span className="block text-[10px] uppercase tracking-[0.2em] text-[#7a5e36]">Retail Cost</span>
                        <span className="mt-1 block font-medium text-[#292522]">{formatCurrency(image.retailCost)}</span>
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#fffaf3] p-2 text-sm">
                      <span className="block text-[10px] uppercase tracking-[0.2em] text-[#7a5e36]">Supplier</span>
                      <span className="mt-1 block font-medium text-[#292522]">{image.supplierName || "Not assigned"}</span>
                    </div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => startEditing(image)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#f0dcc0] bg-white px-3 py-2.5 text-sm font-medium text-[#5c544d]">
                        <PencilLine className="h-4 w-4" />
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(image.id)} disabled={actionId === image.id} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#f0dcc0] bg-[#fffaf3] px-3 py-2.5 text-sm font-medium text-[#5c544d] disabled:opacity-70">
                        <Trash2 className="h-4 w-4" />
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between rounded-[24px] border border-[#f0dcc0] bg-white px-4 py-3">
        <button type="button" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page === 1} className="rounded-full border border-[#f0dcc0] px-3 py-2 text-sm font-medium text-[#5c544d] disabled:cursor-not-allowed disabled:opacity-50">
          Previous
        </button>
        <div className="flex items-center gap-2 text-sm text-[#5c544d]">
          <ImageIcon className="h-4 w-4 text-[#7a5e36]" />
          Page {page} of {totalPages}
        </div>
        <button type="button" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={page >= totalPages} className="rounded-full border border-[#f0dcc0] px-3 py-2 text-sm font-medium text-[#5c544d] disabled:cursor-not-allowed disabled:opacity-50">
          Next
        </button>
      </div>
    </div>
  );
}
