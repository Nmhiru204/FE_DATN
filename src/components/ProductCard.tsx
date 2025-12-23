"use client";

import Link from "next/link";
import Image from "next/image";
import { ShoppingCart, Heart } from "lucide-react";
import { useCart } from "@/store/cart";
import { useWishlist } from "@/store/wishlist";
import Cookies from "js-cookie";

type Props = {
  product: {
    _id: string;
    slug: string;
    name: string;
    price: number;
    brand?: string;
    category?: string;
    image?: string;
  };
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

export default function ProductCard({ product }: Props) {
  const addItem = useCart((s) => s.addItem);

  const wishedIds = useWishlist((s) => s.items);
  const toggleWishlist = useWishlist((s) => s.toggle);
  const isWished = wishedIds.includes(product._id);

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(
      {
        id: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        brand: product.brand,
        category: product.category,
      },
      1
    );
  };

  const onClickHeart = async (e: React.MouseEvent) => {
    e.preventDefault();

    const token = Cookies.get("token");
    if (!token) {
      alert("Bạn cần đăng nhập trước.");
      return;
    }

    const res = await fetch(`${API_BASE}/api/wishlist/toggle`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ productId: product._id }),
    });

    if (!res.ok) {
      const t = await res.text();
      console.log("WISHLIST TOGGLE ERROR:", res.status, t);
      alert("Có lỗi khi cập nhật yêu thích.");
      return;
    }

    // UI đổi màu ngay
    toggleWishlist(product._id);
  };

  return (
    // ✅ CHỈ SỬA DÒNG NÀY
    <Link
      href={`/products/${product._id}`}
      className="card group overflow-hidden"
    >
      <div className="relative w-full overflow-hidden bg-gray-100">
        <button
          type="button"
          onClick={onClickHeart}
          className="absolute right-2 top-2 z-10 rounded-full bg-white/80 p-1.5 shadow-sm hover:bg-white"
        >
          <Heart
            className="h-5 w-5"
            fill={isWished ? "#ef4444" : "none"}
            color={isWished ? "#ef4444" : "#111827"}
          />
        </button>

        <div className="relative aspect-square">
          <Image
            src={product.image || "/img/placeholder.webp"}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(min-width: 1024px) 25vw, 50vw"
          />
        </div>

        <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-black/0 opacity-0 transition duration-300 group-hover:pointer-events-auto group-hover:bg-black/15 group-hover:opacity-100">
          <button
            onClick={onAdd}
            className="mb-3 inline-flex items-center gap-2 rounded-full bg-black px-4 py-2 text-sm font-semibold text-white shadow hover:opacity-90 transition"
          >
            <ShoppingCart className="h-4 w-4" />
            Thêm vào giỏ
          </button>
        </div>
      </div>

      <div className="p-3">
        <div className="line-clamp-2 text-sm font-medium text-gray-900">
          {product.name}
        </div>

        {(product.brand || product.category) && (
          <div className="mt-1 text-xs text-gray-500">
            {product.brand}
            {product.brand && product.category ? " • " : ""}
            {product.category}
          </div>
        )}

        <div className="mt-2 text-base font-semibold text-black">
          {product.price.toLocaleString("vi-VN")}₫
        </div>
      </div>
    </Link>
  );
}
