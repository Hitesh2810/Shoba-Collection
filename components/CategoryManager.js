"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { categoryCatalog } from "@/lib/catalog-data";

export default function CategoryManager() {
  const [categories, setCategories] = useState(categoryCatalog.filter((item) => item.name !== "All"));
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);

  const totalCategories = useMemo(() => categories.length, [categories]);

  function handleAddCategory(event) {
    event.preventDefault();
    const trimmed = newCategory.trim();
    if (!trimmed) return;
    setCategories((current) => [...current, { id: crypto.randomUUID(), name: trimmed }]);
    setNewCategory("");
  }

  function handleUpdateCategory(id, name) {
    setCategories((current) => current.map((item) => (item.id === id ? { ...item, name } : item)));
    setEditingId(null);
  }

  function handleDeleteCategory(id) {
    setCategories((current) => current.filter((category) => category.id !== id));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-[30px] border border-[#f0dcc0] bg-white p-5 shadow-[0_20px_50px_rgba(38,29,20,0.05)]">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#7a5e36]">Categories</p>
            <h3 className="mt-2 text-2xl font-semibold text-[#292522]">Manage collection categories</h3>
          </div>
          <span className="rounded-full bg-[#fff7eb] px-3 py-1 text-sm font-medium text-[#7a5e36]">{totalCategories} active</span>
        </div>

        <form onSubmit={handleAddCategory} className="flex flex-col gap-3 sm:flex-row">
          <input
            value={newCategory}
            onChange={(event) => setNewCategory(event.target.value)}
            placeholder="Add category name"
            className="flex-1 rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-4 py-3 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
          />
          <button type="submit" className="flex items-center justify-center gap-2 rounded-2xl bg-[#fff7eb] px-4 py-3 font-medium text-[#292522]">
            <Plus className="h-4 w-4" />
            Add Category
          </button>
        </form>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {categories.map((category) => (
          <div key={category.id} className="rounded-[26px] border border-[#f0dcc0] bg-white p-4 shadow-[0_16px_35px_rgba(48,35,25,0.05)]">
            {editingId === category.id ? (
              <div className="space-y-3">
                <input
                  defaultValue={category.name}
                  id={`edit-${category.id}`}
                  className="w-full rounded-2xl border border-[#f0dcc0] bg-[#fffdf8] px-3 py-2.5 text-[#292522] outline-none focus:border-[#d4af66] focus:ring-2 focus:ring-[#f7d9a9]"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.getElementById(`edit-${category.id}`);
                      handleUpdateCategory(category.id, input.value.trim());
                    }}
                    className="flex-1 rounded-2xl bg-[#fff7eb] px-3 py-2 text-sm font-medium text-[#292522]"
                  >
                    Save
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className="flex-1 rounded-2xl border border-[#f0dcc0] px-3 py-2 text-sm font-medium text-[#5c544d]">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-lg font-semibold text-[#292522]">{category.name}</p>
                  <span className="rounded-full bg-[#fff7eb] px-2 py-1 text-xs uppercase tracking-[0.2em] text-[#7a5e36]">Live</span>
                </div>
                <div className="mt-5 flex gap-2">
                  <button type="button" onClick={() => setEditingId(category.id)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#f0dcc0] bg-white px-3 py-2 text-sm font-medium text-[#5c544d]">
                    <Pencil className="h-4 w-4" />
                    Edit
                  </button>
                  <button type="button" onClick={() => handleDeleteCategory(category.id)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-[#f0dcc0] bg-[#fffaf3] px-3 py-2 text-sm font-medium text-[#5c544d]">
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
