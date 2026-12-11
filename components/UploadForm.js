"use client";

import { useEffect, useState } from "react";
import { UploadCloud, ImagePlus, Plus, X } from "lucide-react";
import { categoryCatalog } from "@/lib/catalog-data";

const categoryOptions = categoryCatalog.filter((item) => item.name !== "All").map((item) => item.name);

export default function UploadForm() {
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [category, setCategory] = useState("Rings");
  const [originalCost, setOriginalCost] = useState("");
  const [retailCost, setRetailCost] = useState("");
  const [suppliers, setSuppliers] = useState([]);
  const [supplierId, setSupplierId] = useState("");
  const [supplierLoading, setSupplierLoading] = useState(true);
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [supplierName, setSupplierName] = useState("");
  const [supplierSaving, setSupplierSaving] = useState(false);
  const [supplierError, setSupplierError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [codeRefresh, setCodeRefresh] = useState(0);
  const [previewCode, setPreviewCode] = useState("TXR1");

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams({ category });

    fetch(`/api/images/next-code?${query.toString()}`, { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to refresh the generated code preview.");
        return data;
      })
      .then((data) => {
        if (data.imageCode) setPreviewCode(data.imageCode);
      })
      .catch((previewError) => {
        if (previewError.name !== "AbortError") setError("Unable to refresh the generated code preview.");
      });

    return () => controller.abort();
  }, [category, codeRefresh]);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/suppliers", { signal: controller.signal, cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load suppliers.");
        setSuppliers(data.items || []);
      })
      .catch((supplierFetchError) => {
        if (supplierFetchError.name !== "AbortError") setSupplierError(supplierFetchError.message);
      })
      .finally(() => setSupplierLoading(false));

    return () => controller.abort();
  }, []);

  function handleFileSelection(event) {
    const selected = event.target.files?.[0];
    if (!selected) return;

    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const ext = (selected.name || "").split(".").pop()?.toLowerCase();
    if (!allowed.includes(selected.type) && !["jpg", "jpeg", "png", "webp"].includes(ext)) {
      setError("Unsupported image type. Use JPG, JPEG, PNG, or WEBP.");
      return;
    }

    if (selected.size > 5 * 1024 * 1024) {
      setError("Image must be under 5MB.");
      return;
    }

    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    if (!file) {
      setError("Please select an image to upload.");
      setLoading(false);
      return;
    }
    if (!Number.isFinite(Number(originalCost)) || Number(originalCost) <= 0 ||
      !Number.isFinite(Number(retailCost)) || Number(retailCost) <= 0) {
      setError("Enter a positive value for both costs.");
      setLoading(false);
      return;
    }
    if (!supplierId) {
      setError("Select a supplier before uploading.");
      setLoading(false);
      return;
    }

    const payload = new FormData();
    payload.set("category", category);
    payload.set("originalCost", originalCost);
    payload.set("retailCost", retailCost);
    payload.set("supplierId", supplierId);
    payload.set("file", file);

    try {
      const response = await fetch("/api/images", {
        method: "POST",
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Upload failed.");
        setLoading(false);
        return;
      }

      setMessage(`Image uploaded successfully. Code: ${data.item.imageCode}`);
      setFile(null);
      setPreviewUrl("");
      setOriginalCost("");
      setRetailCost("");
      setCategory("Rings");
      setSupplierId("");
      setCodeRefresh((current) => current + 1);
      event.target.reset();
    } catch (uploadError) {
      setError("Upload could not be completed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAddSupplier(event) {
    event.preventDefault();
    setSupplierSaving(true);
    setSupplierError("");

    try {
      const response = await fetch("/api/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: supplierName }),
      });
      const data = await response.json();
      if (!response.ok) {
        setSupplierError(data.error || "Unable to save supplier.");
        return;
      }

      setSuppliers((current) => [...current, data.item].sort((a, b) => a.name.localeCompare(b.name)));
      setSupplierId(data.item.id);
      setSupplierName("");
      setSupplierModalOpen(false);
    } catch (supplierSaveError) {
      setSupplierError("Supplier could not be saved. Please try again.");
    } finally {
      setSupplierSaving(false);
    }
  }

  return (
    <>
    <form onSubmit={handleSubmit} className="rounded-[30px] border border-[#f0dcc0] bg-white p-5 shadow-[0_20px_50px_rgba(38,29,20,0.05)]">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Upload</p>
          <h3 className="mt-2 text-2xl font-semibold text-[#292522]">Add jewellery image</h3>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed border-[#f0dcc0] bg-[#fffaf3] p-8 text-center transition hover:border-[#d4af66] hover:bg-[#fff7eb]">
            <UploadCloud className="h-10 w-10 text-[#7a5e36]" />
            <span className="mt-3 text-lg font-medium text-[#292522]">Drag & drop image here</span>
            <span className="mt-2 text-sm text-[#5c544d]">JPG, JPEG, PNG, or WEBP up to 5MB</span>
            <input type="file" className="hidden" accept="image/jpeg,image/jpg,image/png,image/webp" onChange={handleFileSelection} />
          </label>

          {previewUrl ? (
            <div className="mt-5 overflow-hidden rounded-[24px] border border-[#f0dcc0]">
              <img src={previewUrl} alt="Selected preview" className="h-72 w-full object-cover" />
            </div>
          ) : (
            <div className="mt-5 flex h-72 items-center justify-center rounded-[24px] border border-[#f0dcc0] bg-[#fffaf3] text-[#5c544d]">
              <div className="text-center">
                <ImagePlus className="mx-auto h-8 w-8 text-[#7a5e36]" />
                <p className="mt-2 text-sm">Preview will appear here</p>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div>
            <label htmlFor="originalCost" className="mb-2 block text-sm font-medium text-[#403b39]">
              Original Cost
            </label>
            <input
              id="originalCost"
              type="number"
              min="0.01"
              max="9999999999.99"
              step="0.01"
              required
              value={originalCost}
              onChange={(event) => setOriginalCost(event.target.value)}
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
            />
          </div>

          <div>
            <label htmlFor="retailCost" className="mb-2 block text-sm font-medium text-[#403b39]">
              Retail Cost
            </label>
            <input
              id="retailCost"
              type="number"
              min="0.01"
              max="9999999999.99"
              step="0.01"
              required
              value={retailCost}
              onChange={(event) => setRetailCost(event.target.value)}
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
            />
          </div>

          <div>
            <label htmlFor="supplier" className="mb-2 block text-sm font-medium text-[#403b39]">
              Supplier
            </label>
            <select
              id="supplier"
              value={supplierId}
              onChange={(event) => {
                if (event.target.value === "__add_supplier__") {
                  setSupplierError("");
                  setSupplierModalOpen(true);
                } else {
                  setSupplierId(event.target.value);
                }
              }}
              disabled={supplierLoading}
              required
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9] disabled:opacity-70"
            >
              <option value="">{supplierLoading ? "Loading suppliers..." : "Select a supplier"}</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
              ))}
              <option value="__add_supplier__">+ Add Supplier</option>
            </select>
            {supplierError && !supplierModalOpen ? (
              <p className="mt-2 text-sm text-[#7e4339]">{supplierError}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="category" className="mb-2 block text-sm font-medium text-[#403b39]">
              Category
            </label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
            >
              {categoryOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-[24px] border border-[#f0dcc0] bg-[#fffaf3] p-4">
            <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Generated code</p>
            <p className="mt-3 text-2xl font-semibold text-[#292522]">{previewCode}</p>
          </div>

          {error ? (
            <div className="rounded-2xl border border-[#edb8a4] bg-[#fff2ec] px-3 py-2 text-sm text-[#7e4339]">{error}</div>
          ) : null}

          {message ? (
            <div className="rounded-2xl border border-[#bfdfc8] bg-[#edf9f1] px-3 py-2 text-sm text-[#345d46]">{message}</div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#d4af66] via-[#f4d394] to-[#f8dde5] px-4 py-3 font-semibold text-[#2d2724] shadow-[0_15px_35px_rgba(212,175,102,0.35)] transition hover:brightness-[1.02] disabled:cursor-not-allowed disabled:opacity-80"
          >
            <UploadCloud className="h-4 w-4" />
            {loading ? "Uploading..." : "Upload Image"}
          </button>
        </div>
      </div>
    </form>

    {supplierModalOpen ? (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1b1713]/55 p-4 backdrop-blur-sm" role="presentation">
        <form
          onSubmit={handleAddSupplier}
          className="w-full max-w-md rounded-[28px] border border-[#f0dcc0] bg-white p-6 shadow-[0_25px_70px_rgba(38,29,20,0.2)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-supplier-title"
        >
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Supplier</p>
              <h3 id="add-supplier-title" className="mt-2 text-xl font-semibold text-[#292522]">Add a supplier</h3>
            </div>
            <button
              type="button"
              onClick={() => {
                setSupplierModalOpen(false);
                setSupplierName("");
                setSupplierError("");
              }}
              className="rounded-full bg-[#fff7eb] p-2 text-[#5c544d]"
              aria-label="Close supplier dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <label htmlFor="supplierName" className="mb-2 block text-sm font-medium text-[#403b39]">
            Supplier name
          </label>
          <input
            id="supplierName"
            type="text"
            value={supplierName}
            onChange={(event) => setSupplierName(event.target.value)}
            maxLength={100}
            required
            autoFocus
            className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
          />
          {supplierError ? (
            <div className="mt-3 rounded-2xl border border-[#edb8a4] bg-[#fff2ec] px-3 py-2 text-sm text-[#7e4339]">{supplierError}</div>
          ) : null}
          <div className="mt-5 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => {
                setSupplierModalOpen(false);
                setSupplierName("");
                setSupplierError("");
              }}
              className="rounded-2xl border border-[#f0dcc0] bg-white px-4 py-2.5 text-sm font-medium text-[#5c544d]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={supplierSaving}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#d4af66] via-[#f4d394] to-[#f8dde5] px-4 py-2.5 text-sm font-semibold text-[#2d2724] disabled:opacity-70"
            >
              <Plus className="h-4 w-4" />
              {supplierSaving ? "Saving..." : "Save Supplier"}
            </button>
          </div>
        </form>
      </div>
    ) : null}
    </>
  );
}
