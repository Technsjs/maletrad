"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product, fetchProducts, defaultProducts } from "@/lib/products-db";
import { formatPrice, formatPriceShort } from "@/lib/format";
import { openWhatsApp } from "@/lib/whatsapp";
import { CartLink } from "@/components/cart-link";
import { ProductPurchaseActions } from "@/components/product-purchase-actions";
import {
  Category,
  defaultCategories,
  fetchCategories,
  getCategoryForProduct,
  getCategoryLabel,
  resolveProductCategoryId,
} from "@/lib/categories-db";

const PER_PAGE = 4;

const CATEGORY_HERO: Record<
  string,
  { heroImage: string; heroAlt: string; tagline: string; focalProductId?: string }
> = {
  beads: {
    heroImage: "/royal_coral.png",
    heroAlt: "Royal coral bead strands",
    tagline: "Genuine Benin coral and onyx strands, strung by hand.",
    focalProductId: "royal-coral",
  },
  staff: {
    heroImage: "/hero_walking_stick.png",
    heroAlt: "Hand-carved walking staff",
    tagline: "Every staff cut to your height. Carved in Iroko and iron.",
    focalProductId: "sovereign-eagle",
  },
  cap: {
    heroImage: "/royal_fila.png",
    heroAlt: "Royal Aso-Oke fila cap",
    tagline: "Custom-fitted fila caps woven to match your beads.",
    focalProductId: "royal-fila",
  },
  bag: {
    heroImage: "/beaded_groom_purse.png",
    heroAlt: "Beaded leather wedding purse",
    tagline: "Hand-sewn coral trims on premium leather.",
    focalProductId: "beaded-clutch",
  },
  shoe: {
    heroImage: "/hero_walking_stick.png",
    heroAlt: "Traditional footwear",
    tagline: "Premium traditional footwear for ceremony and celebration.",
  },
  watch: {
    heroImage: "/oyink_chrono.png",
    heroAlt: "Oyink luxury watch",
    tagline: "Precision timepieces for the modern chieftain.",
    focalProductId: "oyink-chrono",
  },
  chain: {
    heroImage: "/gold_cuban_chain.png",
    heroAlt: "Gold Cuban link chain",
    tagline: "Heavy gold chains that drape perfectly over traditional collars.",
    focalProductId: "gold-cuban-chain",
  },
  earrings: {
    heroImage: "/onyx_gold_studs.png",
    heroAlt: "Onyx gold stud earrings",
    tagline: "Subtle prestige details for the modern groom.",
    focalProductId: "onyx-gold-studs",
  },
  ring: {
    heroImage: "/luxury_watch_ring.png",
    heroAlt: "Oyink luxury watch-ring",
    tagline: "Bold statement rings and watch-rings.",
    focalProductId: "imperial-watch-ring",
  },
};

const NAV_LINKS = [
  { label: "Shop", href: "/" },
  { label: "Gallery", href: "#gallery", highlight: true },
  { label: "Philosophy", href: "#philosophy" },
  { label: "Bespoke", href: "#bespoke" },
];

const PHILOSOPHY_PILLARS = [
  {
    num: "01",
    title: "Heritage First",
    body: "We honour the lineage of Benin coral, Yoruba Aso-Oke, and hand-carved Iroko — never diluted, never mass-produced.",
  },
  {
    num: "02",
    title: "Crafted to Measure",
    body: "Your height, your head size, your ceremony date. Every piece is made for one groom, one moment, one legacy.",
  },
  {
    num: "03",
    title: "Direct & Personal",
    body: "Pay online with Paystack or speak to us on WhatsApp — we guide you from selection to delivery, Lagos to London.",
  },
];

/* ─── Inline SVG icons ─── */

function IconMenu() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M4 8h16M4 16h16" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function IconWhatsApp({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.513 2.262 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.504-5.717-1.464L0 24zm6.09-3.606c1.648.978 3.26 1.462 4.854 1.463 5.437 0 9.855-4.414 9.858-9.857.001-2.637-1.023-5.115-2.883-6.978-1.859-1.861-4.336-2.886-6.977-2.887-5.441 0-9.86 4.417-9.863 9.861-.001 1.77.466 3.499 1.348 5.03L1.517 21.84l4.63-1.446z" />
    </svg>
  );
}

function IconChevronLeft() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
    </svg>
  );
}

function IconChevronRight() {
  return (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
    </svg>
  );
}

function IconArrowDown() {
  return (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

/* ─── Sticky header ─── */

function ShowcaseHeader({ category }: { category: Category }) {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  return (
    <header className="fixed top-0 left-0 w-full z-40 glass-panel-sand border-b border-[rgba(24,24,27,0.08)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="lg:hidden p-2 -ml-2 rounded-sm hover:bg-[#EADBC8]/40 transition-colors"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <IconClose /> : <IconMenu />}
        </button>

        <nav className="hidden lg:flex items-center gap-8 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-500">
          {NAV_LINKS.map((link) =>
            link.href.startsWith("/") ? (
              <Link
                key={link.href}
                href={link.href}
                className={`hover:text-zinc-900 transition-colors ${link.highlight ? "text-zinc-900" : ""}`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className={`hover:text-zinc-900 transition-colors ${link.highlight ? "text-zinc-900" : ""}`}
              >
                {link.label}
              </a>
            )
          )}
        </nav>

        <Link
          href="/"
          className="font-serif text-lg sm:text-xl font-semibold tracking-[0.28em] text-zinc-950 uppercase absolute left-1/2 -translate-x-1/2"
        >
          MALETRAD
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <CartLink />
          <button
            type="button"
            onClick={() =>
              openWhatsApp(
                `Hello, I am browsing your ${category.label} collection and would like to enquire.`,
                category.whatsappLine
              )
            }
            className="flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] sm:text-xs font-semibold uppercase tracking-[0.12em] px-3 sm:px-5 py-2.5 transition-colors"
          >
            <IconWhatsApp />
            <span className="hidden sm:inline">Enquire</span>
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-[rgba(24,24,27,0.08)] bg-[#FAF8F5] px-4 py-4 flex flex-col animate-fadeIn">
          {NAV_LINKS.map((link) =>
            link.href.startsWith("/") ? (
              <Link
                key={link.href}
                href={link.href}
                onClick={close}
                className={`py-3.5 border-b border-[rgba(24,24,27,0.06)] text-xs font-medium uppercase tracking-[0.16em] ${
                  link.highlight ? "text-zinc-900" : "text-zinc-600"
                }`}
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={close}
                className="py-3.5 border-b border-[rgba(24,24,27,0.06)] text-xs font-medium uppercase tracking-[0.16em] text-zinc-600"
              >
                {link.label}
              </a>
            )
          )}
          <button
            type="button"
            onClick={() => {
              openWhatsApp(
                `Hello, I am browsing your ${category.label} collection and would like to enquire.`,
                category.whatsappLine
              );
              close();
            }}
            className="mt-4 flex items-center justify-center gap-2 py-3.5 bg-zinc-900 text-white text-xs font-semibold uppercase tracking-[0.14em]"
          >
            <IconWhatsApp />
            WhatsApp Enquiry
          </button>
        </nav>
      )}
    </header>
  );
}

/* ─── Editorial marquee ─── */

function EditorialMarquee() {
  const items = [
    "Hand-Carved Iroko Staffs",
    "Genuine Benin Coral",
    "Custom Sizing",
    "Lagos · London Delivery",
    "Oyink Luxury Watches",
    "18k Gold Chains",
    "Bespoke Wedding Sets",
    "WhatsApp Orders",
  ];
  const doubled = [...items, ...items];

  return (
    <div className="border-y border-[rgba(24,24,27,0.08)] bg-[#F3EFE0] overflow-hidden py-3">
      <div className="animate-marquee">
        {doubled.map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="mx-8 text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.22em] text-zinc-500 whitespace-nowrap"
          >
            {item}
            <span className="mx-8 text-[#EADBC8]">◆</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/* ─── Product card ─── */

function GalleryProductCard({
  product,
  categories,
  index,
  onSelect,
}: {
  product: Product;
  categories: Category[];
  index: number;
  onSelect: (p: Product) => void;
}) {
  const categoryLabel = getCategoryLabel(categories, resolveProductCategoryId(product));

  return (
    <button
      type="button"
      onClick={() => onSelect(product)}
      className="group text-left w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF8F5]"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-[#F3EFE0] border border-[rgba(24,24,27,0.08)]">
        <Image
          src={product.imageUrls[0]}
          alt={product.name}
          fill
          sizes="(max-width: 640px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        <span className="absolute top-3 left-3 text-[9px] font-medium uppercase tracking-[0.2em] text-zinc-900 bg-[#FAF8F5]/90 px-2 py-1">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="absolute bottom-3 right-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          View Piece →
        </span>
      </div>
      <div className="pt-4 pb-2 px-0.5">
        <div className="flex items-baseline justify-between gap-3 mb-1.5">
          <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 font-medium">
            {categoryLabel}
          </span>
          <span className="text-xs font-semibold text-zinc-900 tracking-wide">
            {formatPriceShort(product.price)}
          </span>
        </div>
        <h3 className="font-serif text-base sm:text-lg font-medium text-zinc-900 leading-snug line-clamp-2 group-hover:text-zinc-600 transition-colors">
          {product.name}
        </h3>
      </div>
    </button>
  );
}

/* ─── Full-screen product modal with carousel ─── */

function ProductDetailModal({
  product,
  categories,
  onClose,
}: {
  product: Product;
  categories: Category[];
  onClose: () => void;
}) {
  const [imageIdx, setImageIdx] = useState(0);
  const total = product.imageUrls.length;

  const goPrev = useCallback(() => {
    setImageIdx((i) => (i === 0 ? total - 1 : i - 1));
  }, [total]);

  const goNext = useCallback(() => {
    setImageIdx((i) => (i === total - 1 ? 0 : i + 1));
  }, [total]);

  useEffect(() => {
    setImageIdx(0);
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [product]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, goPrev, goNext]);

  const specs: { label: string; value: string }[] = [];
  if (product.woodType) specs.push({ label: "Material", value: product.woodType });
  if (product.beadType) specs.push({ label: "Beads", value: product.beadType });
  if (product.materials) specs.push({ label: "Materials", value: product.materials });
  if (product.length) specs.push({ label: "Length", value: product.length });
  if (product.weight) specs.push({ label: "Weight", value: product.weight });
  if (product.collar) specs.push({ label: "Accents", value: product.collar });

  const productCategory = getCategoryForProduct(categories, product);

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF8F5] flex flex-col animate-fadeIn">
      {/* Modal header */}
      <div className="sticky top-0 z-10 glass-panel-sand border-b border-[rgba(24,24,27,0.08)] px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="flex items-center gap-2 text-[10px] sm:text-xs font-medium uppercase tracking-[0.16em] text-zinc-600 hover:text-zinc-900 transition-colors"
        >
          <IconChevronLeft />
          Gallery
        </button>
        <span className="font-serif text-sm sm:text-base font-semibold tracking-[0.28em] uppercase">
          MALETRAD
        </span>
        <button
          type="button"
          onClick={onClose}
          className="p-2 -mr-2 text-zinc-500 hover:text-zinc-900 transition-colors"
          aria-label="Close"
        >
          <IconClose />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14">
            {/* Carousel */}
            <div className="space-y-4">
              <div className="relative aspect-square sm:aspect-[4/5] overflow-hidden bg-[#F3EFE0] border border-[rgba(24,24,27,0.08)]">
                <Image
                  src={product.imageUrls[imageIdx]}
                  alt={`${product.name} — image ${imageIdx + 1}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  priority
                />

                {total > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={goPrev}
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#FAF8F5]/90 border border-[rgba(24,24,27,0.1)] hover:bg-white transition-colors"
                      aria-label="Previous image"
                    >
                      <IconChevronLeft />
                    </button>
                    <button
                      type="button"
                      onClick={goNext}
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center bg-[#FAF8F5]/90 border border-[rgba(24,24,27,0.1)] hover:bg-white transition-colors"
                      aria-label="Next image"
                    >
                      <IconChevronRight />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5">
                      {product.imageUrls.map((_, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setImageIdx(idx)}
                          className={`w-1.5 h-1.5 rounded-full transition-colors ${
                            idx === imageIdx ? "bg-white" : "bg-white/40"
                          }`}
                          aria-label={`Go to image ${idx + 1}`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {total > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                  {product.imageUrls.map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      onClick={() => setImageIdx(idx)}
                      className={`relative shrink-0 w-16 h-16 sm:w-20 sm:h-20 overflow-hidden border-2 transition-colors ${
                        imageIdx === idx ? "border-zinc-900" : "border-[rgba(24,24,27,0.12)]"
                      }`}
                    >
                      <Image src={url} alt="" fill sizes="80px" className="object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div className="flex flex-col">
              <p className="text-[10px] uppercase tracking-[0.22em] text-zinc-400 font-medium mb-3">
                {productCategory.label}
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-[2.75rem] font-medium text-zinc-900 leading-[1.1] mb-4">
                {product.name}
              </h2>
              <p className="text-lg sm:text-xl font-medium text-zinc-900 tracking-wide mb-6">
                {formatPrice(product.price)}
              </p>

              <div className="w-12 h-px bg-[#EADBC8] mb-6" />

              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-8">
                {product.narrative}
              </p>

              {specs.length > 0 && (
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 border-t border-[rgba(24,24,27,0.08)] pt-6">
                  {specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-[9px] uppercase tracking-[0.2em] text-zinc-400 mb-1">
                        {spec.label}
                      </dt>
                      <dd className="text-sm text-zinc-800">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}

              {product.details.length > 0 && (
                <ul className="space-y-3 mb-10 border border-[rgba(24,24,27,0.08)] bg-white p-5 sm:p-6">
                  {product.details.map((detail) => (
                    <li key={detail} className="flex gap-3 text-sm text-zinc-600 leading-relaxed">
                      <span className="text-[#C5B49F] font-serif text-lg leading-none mt-0.5">—</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="hidden lg:block">
                <ProductPurchaseActions
                  product={product}
                  onWhatsApp={() => openWhatsApp(product.customMsg, productCategory.whatsappLine)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="lg:hidden sticky bottom-0 border-t border-[rgba(24,24,27,0.08)] bg-[#FAF8F5]/95 backdrop-blur px-4 py-4 safe-bottom">
        <ProductPurchaseActions
          product={product}
          onWhatsApp={() => openWhatsApp(product.customMsg, productCategory.whatsappLine)}
          onClose={onClose}
        />
      </div>
    </div>
  );
}

/* ─── Main page ─── */

export default function ShowcasePage() {
  const [activeCategoryId, setActiveCategoryId] = useState("beads");
  const [categories, setCategories] = useState<Category[]>(defaultCategories);
  const [selected, setSelected] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>(defaultProducts);
  const [page, setPage] = useState(1);

  const [bespokeName, setBespokeName] = useState("");
  const [bespokeNotes, setBespokeNotes] = useState("");

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()])
      .then(([loadedProducts, loadedCategories]) => {
        setProducts(loadedProducts);
        setCategories(loadedCategories);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    setPage(1);
  }, [activeCategoryId]);

  const activeCategory =
    categories.find((c) => c.id === activeCategoryId) ?? categories[0];
  const hero = CATEGORY_HERO[activeCategoryId] ?? CATEGORY_HERO.beads;

  const filtered = products.filter(
    (p) => resolveProductCategoryId(p) === activeCategoryId
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const visible = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const focalProduct =
    filtered.find((p) => p.id === hero.focalProductId) ?? filtered[0] ?? null;

  function submitBespoke(e: React.FormEvent) {
    e.preventDefault();
    if (!bespokeName.trim()) return;
    openWhatsApp(
      `Hello, my name is ${bespokeName.trim()}. I would like a bespoke ${activeCategory.label} order.\n\nDetails: ${bespokeNotes.trim() || "Please contact me to discuss."}`,
      activeCategory.whatsappLine
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-zinc-900 pb-24 lg:pb-0">
      <ShowcaseHeader category={activeCategory} />

      <main className="pt-14 sm:pt-16">
        <EditorialMarquee />

        {/* ── Gallery hero ── */}
        <section className="relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-8 sm:pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
              {/* Copy */}
              <div className="lg:col-span-5 order-2 lg:order-1 space-y-6 sm:space-y-8">
                <div>
                  <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.24em] text-zinc-400 mb-4">
                    {activeCategory.label} · Editorial Gallery
                  </p>
                  <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-medium leading-[1.08] text-zinc-900">
                    Walk with Pride.
                    <br />
                    <span className="italic text-zinc-600">Wear Your Royalty.</span>
                  </h1>
                </div>

                <p className="text-sm sm:text-base text-zinc-600 leading-relaxed max-w-md">
                  {hero.tagline} Browse curated pieces from our{" "}
                  <span className="text-zinc-900 font-medium">{activeCategory.label}</span> category.
                </p>

                {/* Category toggle */}
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = activeCategoryId === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategoryId(cat.id)}
                        className={`px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-[0.12em] border transition-colors ${
                          active
                            ? "bg-zinc-900 text-white border-zinc-900"
                            : "bg-white hover:bg-[#F3EFE0] text-zinc-700 border-[rgba(24,24,27,0.12)]"
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                <a
                  href="#gallery"
                  className="inline-flex items-center gap-2 text-[10px] font-medium uppercase tracking-[0.2em] text-zinc-500 hover:text-zinc-900 transition-colors"
                >
                  Explore {filtered.length} Pieces
                  <IconArrowDown />
                </a>
              </div>

              {/* Focal image */}
              <div className="lg:col-span-7 order-1 lg:order-2">
                <div className="relative">
                  <div className="absolute -inset-3 sm:-inset-4 border border-[#EADBC8] pointer-events-none" />
                  <div className="relative aspect-[4/5] sm:aspect-[3/4] lg:aspect-[4/5] overflow-hidden bg-[#F3EFE0]">
                    <Image
                      src={focalProduct?.imageUrls[0] ?? hero.heroImage}
                      alt={focalProduct?.name ?? hero.heroAlt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    <div className="absolute bottom-0 left-0 right-0 p-5 sm:p-8">
                      <p className="text-[10px] uppercase tracking-[0.22em] text-[#EADBC8] mb-2">
                        Featured Piece
                      </p>
                      {focalProduct && (
                        <>
                          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-white leading-tight mb-2">
                            {focalProduct.name}
                          </h2>
                          <p className="text-sm text-white/80 mb-4">
                            {formatPrice(focalProduct.price)}
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelected(focalProduct)}
                            className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white border border-white/40 px-5 py-2.5 hover:bg-white hover:text-zinc-900 transition-colors"
                          >
                            View Details
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  {/* Secondary hero bleed */}
                  <div className="hidden sm:block absolute -bottom-6 -left-6 w-32 h-40 overflow-hidden border border-[rgba(24,24,27,0.1)] opacity-60">
                    <Image
                      src={hero.heroImage}
                      alt=""
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Black promo strip ── */}
        <section className="bg-zinc-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="max-w-xl">
              <p className="text-[10px] uppercase tracking-[0.24em] text-[#EADBC8] mb-3">
                {activeCategory.label}
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-medium leading-tight mb-3">
                {hero.tagline}
              </h2>
              <p className="text-sm text-zinc-400 leading-relaxed">
                Custom sizing, hand-finished details, and WhatsApp orders — Lagos to London.
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                openWhatsApp(
                  `Hello, I am browsing your ${activeCategory.label} collection and would like to enquire.`,
                  activeCategory.whatsappLine
                )
              }
              className="shrink-0 self-start md:self-center px-8 py-4 bg-[#EADBC8] text-zinc-900 text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-[#F3EFE0] transition-colors"
            >
              Start Enquiry
            </button>
          </div>
        </section>

        {/* ── Product grid ── */}
        <section id="gallery" className="px-4 sm:px-6 py-14 sm:py-20 max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10 sm:mb-14">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-zinc-400 mb-2">
                Category
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-zinc-900">
                {activeCategory.label}
              </h2>
              <p className="text-sm text-zinc-500 mt-2">{hero.tagline}</p>
            </div>
            <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
              {filtered.length} Curated Pieces
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-14">
            {visible.map((product, i) => (
              <GalleryProductCard
                key={product.id}
                product={product}
                categories={categories}
                index={(page - 1) * PER_PAGE + i}
                onSelect={setSelected}
              />
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20 border border-dashed border-[rgba(24,24,27,0.12)]">
              <p className="font-serif text-xl text-zinc-500">No pieces in this collection yet.</p>
              <Link
                href="/"
                className="inline-block mt-4 text-[10px] uppercase tracking-[0.18em] text-zinc-900 underline"
              >
                Return to Shop
              </Link>
            </div>
          )}

          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-14 pt-8 border-t border-[rgba(24,24,27,0.08)]">
              <span className="text-[10px] uppercase tracking-[0.18em] text-zinc-400">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-0 border border-[rgba(24,24,27,0.12)]">
                <button
                  type="button"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] disabled:opacity-30 hover:bg-[#F3EFE0] transition-colors border-r border-[rgba(24,24,27,0.12)]"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] bg-zinc-900 text-white disabled:opacity-30 hover:bg-zinc-800 transition-colors"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* ── Philosophy / creed ── */}
        <section id="philosophy" className="bg-[#F3EFE0] border-y border-[rgba(24,24,27,0.08)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="max-w-2xl mx-auto text-center mb-14 sm:mb-20">
              <p className="text-[10px] uppercase tracking-[0.24em] text-zinc-400 mb-4">
                Our Creed
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-zinc-900 leading-tight mb-6">
                Tradition is not nostalgia.
                <br />
                <span className="italic">It is inheritance.</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed">
                MaleTrad exists for the groom who understands that what he wears on his wedding day
                carries the weight of generations. We do not sell costumes — we craft regalia.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 md:gap-px bg-[rgba(24,24,27,0.08)] md:border border-[rgba(24,24,27,0.08)]">
              {PHILOSOPHY_PILLARS.map((pillar) => (
                <div
                  key={pillar.num}
                  className="bg-[#F3EFE0] p-8 sm:p-10 md:bg-[#FAF8F5]"
                >
                  <span className="block font-serif text-4xl text-[#EADBC8] mb-4">{pillar.num}</span>
                  <h3 className="font-serif text-xl sm:text-2xl font-medium text-zinc-900 mb-3">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>

            <blockquote className="mt-14 sm:mt-20 max-w-3xl mx-auto text-center">
              <p className="font-serif text-xl sm:text-2xl lg:text-3xl font-medium italic text-zinc-800 leading-relaxed">
                &ldquo;A man&apos;s wedding day is the one day he must look like what his ancestors
                dreamed he would become.&rdquo;
              </p>
              <footer className="mt-6 text-[10px] uppercase tracking-[0.22em] text-zinc-400">
                — MaleTrad House
              </footer>
            </blockquote>
          </div>
        </section>

        {/* ── Bespoke custom order ── */}
        <section id="bespoke" className="px-4 sm:px-6 py-16 sm:py-24 max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-zinc-400 mb-4">
                Bespoke Commissions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-zinc-900 leading-tight mb-6">
                Something made
                <br />
                <span className="italic">only for you.</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 leading-relaxed mb-8 max-w-md">
                Not seeing exactly what you need? We take custom orders for wedding sets, engraved
                staffs, matched bead-and-cap combinations, and full Oyink jewelry pairings. Tell us
                your vision — we reply on WhatsApp with price and timeline.
              </p>

              <ul className="space-y-4 mb-8">
                {[
                  "Custom-height walking staffs (Iroko or iron)",
                  "Matched coral bead + Aso-Oke fila sets",
                  "Engraved brass collars and family crests",
                  "Full wedding + Oyink jewelry bundles",
                ].map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm text-zinc-700"
                  >
                    <span className="w-1 h-1 rounded-full bg-[#EADBC8] mt-2 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  openWhatsApp(
                    `Hello, I am interested in a bespoke ${activeCategory.label} commission.`,
                    activeCategory.whatsappLine
                  )
                }
                className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-900 border-b border-zinc-900 pb-0.5 hover:text-zinc-600 hover:border-zinc-600 transition-colors"
              >
                <IconWhatsApp />
                Or message us directly
              </button>
            </div>

            <form
              onSubmit={submitBespoke}
              className="bg-white border border-[rgba(24,24,27,0.08)] p-6 sm:p-8 lg:p-10 space-y-6"
            >
              <div className="pb-4 border-b border-[rgba(24,24,27,0.06)]">
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-400 mb-1">
                  Commission Request
                </p>
                <p className="font-serif text-xl text-zinc-900">
                  {activeCategory.label} Bespoke
                </p>
              </div>

              <div>
                <label
                  htmlFor="bespoke-name"
                  className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2"
                >
                  Your Name
                </label>
                <input
                  id="bespoke-name"
                  value={bespokeName}
                  onChange={(e) => setBespokeName(e.target.value)}
                  required
                  placeholder="Full name"
                  className="w-full border border-[rgba(24,24,27,0.12)] bg-[#FAF8F5] px-4 py-3.5 text-base focus:outline-none focus:border-zinc-900 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="bespoke-notes"
                  className="block text-[10px] uppercase tracking-[0.18em] text-zinc-500 mb-2"
                >
                  Your Vision
                </label>
                <textarea
                  id="bespoke-notes"
                  value={bespokeNotes}
                  onChange={(e) => setBespokeNotes(e.target.value)}
                  rows={4}
                  placeholder="Height, ceremony date, bead preferences, engraving details, budget range..."
                  className="w-full border border-[rgba(24,24,27,0.12)] bg-[#FAF8F5] px-4 py-3.5 text-base focus:outline-none focus:border-zinc-900 transition-colors resize-none"
                />
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">
                Submitting opens WhatsApp with your details pre-filled. We typically reply within a
                few hours during Lagos business hours.
              </p>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-4 bg-zinc-900 hover:bg-zinc-800 text-white text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors"
              >
                <IconWhatsApp className="w-4 h-4" />
                Send Bespoke Request
              </button>
            </form>
          </div>
        </section>

        {/* ── Return to shop CTA ── */}
        <section className="border-t border-[rgba(24,24,27,0.08)] bg-zinc-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-16 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#EADBC8] mb-2">
                Full Catalogue
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium">
                Ready to order? Visit the main shop.
              </h2>
            </div>
            <Link
              href="/"
              className="shrink-0 self-start sm:self-center px-8 py-4 border border-white/30 text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-white hover:text-zinc-900 transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        </section>
      </main>

      {/* ── Premium footer ── */}
      <footer className="border-t border-[rgba(24,24,27,0.08)] px-4 sm:px-6 py-10 sm:py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-10">
            <div>
              <p className="font-serif text-xl font-semibold tracking-[0.28em] text-zinc-900 uppercase mb-3">
                MALETRAD
              </p>
              <p className="text-sm text-zinc-500 leading-relaxed max-w-xs">
                Premium men&apos;s traditional wedding wear &amp; Oyink luxury jewelry.
                <br />
                Lagos, Nigeria · Worldwide delivery via WhatsApp.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-8 text-sm">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-400 mb-3">
                  Navigate
                </p>
                <ul className="space-y-2 text-zinc-600">
                  <li>
                    <Link href="/" className="hover:text-zinc-900 transition-colors">
                      Shop
                    </Link>
                  </li>
                  <li>
                    <a href="#gallery" className="hover:text-zinc-900 transition-colors">
                      Gallery
                    </a>
                  </li>
                  <li>
                    <a href="#philosophy" className="hover:text-zinc-900 transition-colors">
                      Philosophy
                    </a>
                  </li>
                  <li>
                    <a href="#bespoke" className="hover:text-zinc-900 transition-colors">
                      Bespoke
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-400 mb-3">
                  Collections
                </p>
                <ul className="space-y-2 text-zinc-600">
                  {categories.slice(0, 6).map((cat) => (
                    <li key={cat.id}>
                      <button
                        type="button"
                        onClick={() => setActiveCategoryId(cat.id)}
                        className="hover:text-zinc-900 transition-colors text-left"
                      >
                        {cat.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-zinc-400 mb-3">
                  Contact
                </p>
                <ul className="space-y-2 text-zinc-600">
                  <li>
                    <button
                      type="button"
                      onClick={() => openWhatsApp("Hello MaleTrad!", "maletrad")}
                      className="hover:text-zinc-900 transition-colors text-left"
                    >
                      Wedding WhatsApp
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => openWhatsApp("Hello Oyink Jewelry!", "oyink")}
                      className="hover:text-zinc-900 transition-colors text-left"
                    >
                      Jewelry WhatsApp
                    </button>
                  </li>
                  <li>
                    <Link href="/admin" className="hover:text-zinc-900 transition-colors">
                      Manage Items
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-[rgba(24,24,27,0.06)] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-[10px] uppercase tracking-[0.16em] text-zinc-400">
            <p>© {new Date().getFullYear()} MaleTrad. All rights reserved.</p>
            <p>Crafted with pride in Lagos</p>
          </div>
        </div>
      </footer>

      {/* ── Mobile bottom bar ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 glass-panel-sand border-t border-[rgba(24,24,27,0.08)] px-4 py-3 safe-bottom">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() =>
              openWhatsApp(
                `Hello, I am browsing your ${activeCategory.label} collection and would like to enquire.`,
                activeCategory.whatsappLine
              )
            }
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-zinc-900 text-white text-[10px] font-semibold uppercase tracking-[0.12em]"
          >
            <IconWhatsApp />
            Enquire
          </button>
          <a
            href="#gallery"
            className="flex items-center justify-center px-5 py-3 border border-[rgba(24,24,27,0.12)] text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-700"
          >
            Browse
          </a>
        </div>
      </div>

      {selected && (
        <ProductDetailModal
          product={selected}
          categories={categories}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
