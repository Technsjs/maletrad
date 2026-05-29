"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Product,
  fetchProducts,
  addProductToDatabase,
  defaultProducts,
} from "@/lib/products-db";
import {
  Category,
  fetchCategories,
  addCategoryToDatabase,
  seedDefaultCategories,
  slugifyCategoryId,
  getCategoryLabel,
  resolveProductCategoryId,
  defaultCategories,
  type WhatsAppLine,
} from "@/lib/categories-db";
import { buildOrderMessage } from "@/lib/whatsapp";
import { formatPriceShort } from "@/lib/format";
import { fetchRecentOrders, type Order } from "@/lib/orders-db";

const PHOTOS = [
  { label: "Coral Beads", path: "/royal_coral.png" },
  { label: "Wood Staff", path: "/sovereign_eagle.png" },
  { label: "Onyx Necklace", path: "/onyx_chief.png" },
  { label: "Iron Staff", path: "/iron_coronation.png" },
  { label: "Fila Cap", path: "/royal_fila.png" },
  { label: "Beaded Purse", path: "/beaded_groom_purse.png" },
  { label: "Watch", path: "/oyink_chrono.png" },
  { label: "Gold Chain", path: "/gold_cuban_chain.png" },
  { label: "Stud Earrings", path: "/onyx_gold_studs.png" },
  { label: "Watch Ring", path: "/luxury_watch_ring.png" },
];

function slugify(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [categoryId, setCategoryId] = useState("beads");
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState(PHOTOS[0].path);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryLine, setNewCategoryLine] = useState<WhatsAppLine>("maletrad");
  const [orders, setOrders] = useState<Order[]>([]);

  async function loadAll() {
    setLoading(true);
    try {
      await seedDefaultCategories();
      const [loadedProducts, loadedCategories] = await Promise.all([
        fetchProducts(),
        fetchCategories(),
      ]);
      setProducts(loadedProducts);
      setCategories(loadedCategories);
      setOrders(await fetchRecentOrders());
      if (loadedCategories.length > 0 && !loadedCategories.find((c) => c.id === categoryId)) {
        setCategoryId(loadedCategories[0].id);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !price.trim()) {
      setMessage("Please fill in name, price, and description.");
      return;
    }

    const euroPrice = Number(price);
    if (!euroPrice || euroPrice < 1) {
      setMessage("Enter a valid price.");
      return;
    }

    const cat = categories.find((c) => c.id === categoryId) ?? categories[0];
    setSaving(true);
    setMessage("");

    const product: Product = {
      id: slugify(name) || `item-${Date.now()}`,
      name: name.trim(),
      price: euroPrice,
      categoryId: cat.id,
      narrative: description.trim(),
      details: [],
      imageUrls: [photo],
      customMsg: buildOrderMessage(name.trim(), euroPrice, cat.label, cat.whatsappLine),
    };

    try {
      await addProductToDatabase(product);
      setMessage(`"${product.name}" saved under ${cat.label}.`);
      setName("");
      setPrice("");
      setDescription("");
      await loadAll();
    } catch {
      setMessage(`"${product.name}" saved on this phone. Will sync when online.`);
      await loadAll();
    } finally {
      setSaving(false);
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    const id = slugifyCategoryId(newCategoryName);
    if (!id) {
      setMessage("Category name is too short.");
      return;
    }

    const category: Category = {
      id,
      label: newCategoryName.trim(),
      order: categories.length + 1,
      whatsappLine: newCategoryLine,
    };

    try {
      await addCategoryToDatabase(category);
      setMessage(`Category "${category.label}" added.`);
      setNewCategoryName("");
      await loadAll();
      setCategoryId(id);
    } catch {
      setMessage(`Category "${category.label}" saved on this phone.`);
      await loadAll();
      setCategoryId(id);
    }
  }

  function removeCustom(id: string) {
    const stored = localStorage.getItem("maletrad_custom_products");
    if (!stored) return;
    const list = (JSON.parse(stored) as Product[]).filter((p) => p.id !== id);
    localStorage.setItem("maletrad_custom_products", JSON.stringify(list));
    loadAll();
    setMessage("Item removed.");
  }

  const customProducts = products.filter(
    (p) => !defaultProducts.some((d) => d.id === p.id)
  );

  return (
    <div className="min-h-screen bg-zinc-50 pb-10">
      <div className="bg-white border-b border-zinc-200 px-4 py-4">
        <div className="max-w-lg mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-zinc-900">Shop Manager</h1>
            <p className="text-sm text-zinc-500">Items & categories</p>
          </div>
          <Link href="/" className="text-sm font-semibold text-emerald-700">
            View Shop →
          </Link>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 pt-6 space-y-6">
        {message && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm rounded-xl p-4">
            {message}
          </div>
        )}

        <form onSubmit={handleSave} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-5">
          <h2 className="text-sm font-bold text-zinc-900">Add item</h2>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Item name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Royal Coral Beads"
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Price (€)</label>
            <input
              type="number"
              inputMode="decimal"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="e.g. 280"
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
            />
            {price && Number(price) > 0 && (
              <p className="text-sm text-zinc-500 mt-1">
                ≈ {formatPriceShort(Number(price))} for customers
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-2">Category</label>
            {loading ? (
              <p className="text-sm text-zinc-500">Loading categories...</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoryId(cat.id)}
                    className={`px-3 py-2 rounded-xl text-sm font-semibold border ${
                      categoryId === cat.id
                        ? "bg-zinc-900 text-white border-zinc-900"
                        : "bg-white text-zinc-700 border-zinc-300"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Short description customers will read..."
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-2">Photo</label>
            <div className="grid grid-cols-5 gap-2">
              {PHOTOS.map((item) => (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => setPhoto(item.path)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 ${
                    photo === item.path ? "border-zinc-900" : "border-zinc-200"
                  }`}
                >
                  <Image src={item.path} alt={item.label} fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-4 bg-zinc-900 text-white font-semibold rounded-xl disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Item"}
          </button>
        </form>

        <form onSubmit={handleAddCategory} className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-zinc-900">Add category</h2>
          <p className="text-xs text-zinc-500">Categories sync to Firebase so the shop can filter by them.</p>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-1.5">Category name</label>
            <input
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              placeholder="e.g. Shoes, Agbada, Bracelet"
              className="w-full border border-zinc-300 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-zinc-900"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-zinc-800 mb-2">WhatsApp line</label>
            <div className="grid grid-cols-2 gap-2">
              {(["maletrad", "oyink"] as const).map((line) => (
                <button
                  key={line}
                  type="button"
                  onClick={() => setNewCategoryLine(line)}
                  className={`py-2.5 rounded-xl text-sm font-semibold border ${
                    newCategoryLine === line
                      ? "bg-zinc-900 text-white border-zinc-900"
                      : "bg-white text-zinc-700 border-zinc-300"
                  }`}
                >
                  {line === "maletrad" ? "MaleTrad" : "Oyink"}
                </button>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 border border-zinc-300 text-zinc-900 font-semibold rounded-xl hover:bg-zinc-50"
          >
            Add Category
          </button>
        </form>

        <section className="bg-white border border-zinc-200 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-zinc-900 mb-3">Your added items</h2>
          {loading ? (
            <p className="text-sm text-zinc-500">Loading...</p>
          ) : customProducts.length === 0 ? (
            <p className="text-sm text-zinc-500">No custom items yet.</p>
          ) : (
            <ul className="space-y-3">
              {customProducts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 border-b border-zinc-100 pb-3 last:border-0 last:pb-0">
                  <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0">
                    <Image src={p.imageUrls[0]} alt="" fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-zinc-900 truncate">{p.name}</p>
                    <p className="text-xs text-zinc-500">
                      {getCategoryLabel(categories, resolveProductCategoryId(p))} · {formatPriceShort(p.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustom(p.id)}
                    className="text-xs font-semibold text-red-600 shrink-0"
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="bg-white border border-zinc-200 rounded-2xl p-5">
          <h2 className="text-sm font-bold text-zinc-900 mb-1">Paystack orders</h2>
          <p className="text-xs text-zinc-500 mb-3">Paid orders saved after successful checkout.</p>
          {orders.length === 0 ? (
            <p className="text-sm text-zinc-500">No paid orders yet.</p>
          ) : (
            <ul className="space-y-3 max-h-80 overflow-y-auto">
              {orders.map((order) => (
                <li key={order.id} className="border-b border-zinc-100 pb-3 last:border-0 last:pb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-zinc-900">{order.customerName}</p>
                      <p className="text-xs text-zinc-500">{order.customerPhone || order.customerEmail}</p>
                      <p className="text-xs text-zinc-400 mt-0.5 font-mono">{order.paystackReference}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold">₦{(order.amountKobo / 100).toLocaleString()}</p>
                      <p className="text-[10px] uppercase tracking-wide text-emerald-700">{order.status}</p>
                    </div>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">
                    {order.items.map((i) => `${i.name} ×${i.quantity}`).join(" · ")}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
