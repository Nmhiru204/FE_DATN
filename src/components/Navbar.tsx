/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import Image from "next/image";
import Container from "@/components/Container";
import {
  Search,
  ShoppingCart,
  User,
  Heart,
  Menu,
  ChevronDown,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/cart";
import Cookies from "js-cookie";

export default function Navbar() {
  const router = useRouter();
  const [q, setQ] = useState("");

  /* ===== AUTOCOMPLETE ===== */
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loadingSuggest, setLoadingSuggest] = useState(false);

  useEffect(() => {
    if (!q.trim()) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoadingSuggest(true);
        const res = await fetch(
          `http://localhost:5000/products/search?q=${encodeURIComponent(q)}`
        );
        const json = await res.json();
        if (json?.success) setSuggestions(json.data || []);
      } catch {
        setSuggestions([]);
      } finally {
        setLoadingSuggest(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [q]);

  /* ===== CART ===== */
  const totalQty = useCart((s) => s.totalQty());
  const [mounted, setMounted] = useState(false);

  /* ===== USER ===== */
  const [user, setUser] = useState<any>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMounted(true), []);

  const clearAuth = () => {
    Cookies.remove("token", { path: "/" });
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    setUser(null);
    setMenuOpen(false);
  };

  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      clearAuth();
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) {
          if (!cancelled) clearAuth();
          return;
        }

        const json = await res.json();
        if (!cancelled && json?.success) setUser(json.data);
      } catch {
        if (!cancelled) clearAuth();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push("/auth");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return router.push("/products");
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
    setSuggestions([]);
  };

  /* ===== USER DISPLAY ===== */
  const firstName = user?.firstName || "";
  const lastName = user?.lastName || "";
  const shortName = lastName || firstName;
  const avatarChar = (firstName || lastName || "U").charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b">
      <Container className="flex h-20 items-center justify-between">
        {/* LEFT */}
        <div className="flex items-center gap-10">
          {/* LOGO ONLY */}
          <Link href="/" className="flex items-center">
            <Image
              src="/img/logo.jpg"
              alt="Magic Watches"
              width={120}
              height={120}
              className="object-contain"
            />
          </Link>

          <nav className="hidden md:flex gap-8 text-sm font-medium text-gray-700">
            <Link href="/products" className="hover:text-black transition">
              Sản phẩm
            </Link>
            <Link href="/news" className="hover:text-black transition">
              Tin tức
            </Link>
            <Link href="/about" className="hover:text-black transition">
              Giới thiệu
            </Link>
            <Link href="/contact" className="hover:text-black transition">
              Liên hệ
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="text-orange-500 font-semibold"
              >
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-4">
          {/* SEARCH */}
          <form onSubmit={onSubmit} className="hidden md:block relative">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Tìm đồng hồ..."
              className="w-80 rounded-full border px-4 py-2.5 pl-11 text-sm focus:ring-2 focus:ring-black/10"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />

            {(loadingSuggest || suggestions.length > 0) && (
              <div className="absolute top-full left-0 mt-2 w-full bg-white rounded-2xl shadow-xl border z-50 overflow-hidden">
                {loadingSuggest && (
                  <div className="p-4 text-sm text-gray-500">
                    Đang tìm...
                  </div>
                )}

                {!loadingSuggest &&
                  suggestions.map((p) => (
                    <Link
                      key={p._id}
                      href={`/products/${p._id}`}
                      onClick={() => {
                        setQ("");
                        setSuggestions([]);
                      }}
                      className="flex gap-3 px-4 py-3 hover:bg-gray-50"
                    >
                      <img
                        src={p.image || "/img/placeholder.webp"}
                        className="h-12 w-12 rounded-lg object-cover"
                      />
                      <div className="flex-1">
                        <div className="text-sm font-medium line-clamp-1">
                          {p.TenDH}
                        </div>
                        <div className="text-xs text-orange-600 font-semibold">
                          {p.Gia?.toLocaleString()}₫
                        </div>
                      </div>
                    </Link>
                  ))}

                {!loadingSuggest && suggestions.length === 0 && (
                  <div className="p-4 text-sm text-gray-500">
                    Không tìm thấy sản phẩm
                  </div>
                )}

                <button
                  type="button"
                  onClick={() =>
                    router.push(`/products?q=${encodeURIComponent(q)}`)
                  }
                  className="w-full text-sm py-2 border-t hover:bg-gray-50"
                >
                  Xem tất cả kết quả
                </button>
              </div>
            )}
          </form>

          {/* WISHLIST */}
          <Link href="/wishlist" className="p-2 rounded-xl hover:bg-gray-100">
            <Heart />
          </Link>

          {/* USER */}
          {!user ? (
            <Link href="/auth" className="p-2 rounded-xl hover:bg-gray-100">
              <User />
            </Link>
          ) : (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-full bg-gray-100 hover:bg-gray-200 transition"
              >
                <div className="h-7 w-7 rounded-full bg-black text-white flex items-center justify-center text-xs font-bold">
                  {avatarChar}
                </div>
                <span className="text-sm font-medium max-w-[80px] truncate">
                  {shortName}
                </span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow border overflow-hidden">
                  <Link
                    href="/order-history"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    📦 Lịch sử đơn hàng
                  </Link>
                  <Link
                    href="/profile"
                    className="block px-4 py-2 hover:bg-gray-100"
                  >
                    👤 Tài khoản
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full text-left px-4 py-2 text-red-600 hover:bg-gray-100"
                  >
                    🚪 Đăng xuất
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CART */}
          <Link href="/cart" className="relative p-2 rounded-xl hover:bg-gray-100">
            <ShoppingCart />
            {mounted && totalQty > 0 && (
              <span className="absolute -top-1 -right-1 bg-black text-white text-[10px] px-1 rounded-full">
                {totalQty}
              </span>
            )}
          </Link>

          <button className="md:hidden p-2">
            <Menu />
          </button>
        </div>
      </Container>
    </header>
  );
}
