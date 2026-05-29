"use client";

import Link from "next/link";
import { useCart } from "@/components/cart-provider";

export function CartLink({ className = "" }: { className?: string }) {
  const { count } = useCart();

  return (
    <Link
      href="/cart"
      className={`relative inline-flex items-center justify-center p-2 text-zinc-600 hover:text-zinc-900 transition-colors ${className}`}
      aria-label={`Cart, ${count} items`}
    >
      <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
      </svg>
      {count > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[1.125rem] h-[1.125rem] px-0.5 bg-zinc-900 text-white rounded-full flex items-center justify-center text-[9px] font-bold">
          {count > 9 ? "9+" : count}
        </span>
      )}
    </Link>
  );
}
