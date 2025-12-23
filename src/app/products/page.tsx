/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Container from "@/components/Container";
import ProductCard from "@/components/ProductCard";
import { ChevronDown, Filter } from "lucide-react";
import Cookies from "js-cookie";
import { useCart } from "@/store/cart";

/* ================= API BASE ================= */
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/+$/, "") ||
  "http://localhost:5000";

/* ================= TYPES ================= */
type ApiBrand = { _id: string; TenTH: string };
type ApiCategory = { _id: string; TenLoai: string; isHidden?: boolean };

type ApiProduct = {
  _id: string;
  TenDH: string;
  Gia: number;
  SoLuong: number;
  ThuongHieu: ApiBrand | string;
  MaLoai: ApiCategory | string;
  images?: {
    main?: string;
    gallery?: string[];
  };
  isHidden?: boolean;
};

export type UiProduct = {
  _id: string;
  slug: string;
  name: string;
  price: number;
  quantity: number;
  brand?: string;
  category?: string;
  image?: string;
  raw: ApiProduct;
};

/* ================= PRICE RANGE ================= */
const PRICE_RANGES = [
  { id: "all", label: "Tất cả giá", min: 0, max: Infinity },
  { id: "under-500k", label: "Dưới 500K", min: 0, max: 500_000 },
  { id: "500k-1m", label: "500K - 1M", min: 500_000, max: 1_000_000 },
  { id: "1m-2m", label: "1M - 2M", min: 1_000_000, max: 2_000_000 },
  { id: "over-2m", label: "Trên 2M", min: 2_000_000, max: Infinity },
];

const ITEMS_PER_PAGE = 8;

/* ================= HELPERS ================= */
function slugify(str: string) {
  return str
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function adaptProduct(p: ApiProduct): UiProduct {
  return {
    _id: p._id,
    slug: `${slugify(p.TenDH)}-${p._id.slice(-6)}`,
    name: p.TenDH,
    price: p.Gia,
    quantity: p.SoLuong,
    brand: typeof p.ThuongHieu === "object" ? p.ThuongHieu.TenTH : undefined,
    category: typeof p.MaLoai === "object" ? p.MaLoai.TenLoai : undefined,
    image: p.images?.main ?? "/img/placeholder.webp",
    raw: p,
  };
}

async function fetchJson(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, { cache: "no-store" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

/* ================= PAGE ================= */
export default function ProductsPage() {
  const searchParams = useSearchParams();
  const keyword = searchParams.get("q")?.toLowerCase() || "";

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [allProducts, setAllProducts] = useState<UiProduct[]>([]);
  const [allCategories, setAllCategories] = useState<ApiCategory[]>([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPriceRange, setSelectedPriceRange] = useState("all");
  const [sortBy, setSortBy] = useState("popular");
  const [currentPage, setCurrentPage] = useState(1);

  const addItem = useCart((s) => s.addItem);

  /* ========== LOAD DATA ========== */
  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        setError(null);

        const [pRes, cRes] = await Promise.all([
          fetchJson("/products"),
          fetchJson("/categories"),
        ]);

        if (!pRes?.success || !Array.isArray(pRes.data))
          throw new Error("Dữ liệu sản phẩm không hợp lệ");

        if (!cRes?.success || !Array.isArray(cRes.data))
          throw new Error("Dữ liệu danh mục không hợp lệ");

        setAllProducts(pRes.data.map(adaptProduct));
        setAllCategories(cRes.data);
      } catch (err: any) {
        console.error(err);
        setError(err.message || "Lỗi tải dữ liệu");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  /* ========== FILTER + SEARCH + SORT ========== */
  const filteredProducts = useMemo(() => {
    let list = [...allProducts];

    // Ẩn sản phẩm bị admin ẩn
    list = list.filter((p) => !p.raw.isHidden);

    // Ẩn danh mục bị ẩn
    const hiddenCats = allCategories
      .filter((c) => c.isHidden)
      .map((c) => c.TenLoai);
    list = list.filter((p) => !hiddenCats.includes(p.category || ""));

    // 🔥 SEARCH KEYWORD
    if (keyword) {
      list = list.filter((p) =>
        p.name.toLowerCase().includes(keyword)
      );
    }

    // Lọc danh mục
    if (selectedCategory !== "all") {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Lọc giá
    const range = PRICE_RANGES.find((r) => r.id === selectedPriceRange);
    if (range) {
      list = list.filter(
        (p) => p.price >= range.min && p.price <= range.max
      );
    }

    // Sort
    if (sortBy === "price-low") list.sort((a, b) => a.price - b.price);
    if (sortBy === "price-high") list.sort((a, b) => b.price - a.price);

    return list;
  }, [
    allProducts,
    allCategories,
    keyword,
    selectedCategory,
    selectedPriceRange,
    sortBy,
  ]);

  /* ========== PAGINATION ========== */
  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginated = filteredProducts.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  /* ========== UI ========== */
  return (
    <Container className="py-8">
      <div className="flex flex-col gap-8 lg:flex-row">
        {/* ===== SIDEBAR ===== */}
        <aside className="w-full lg:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            {/* CATEGORY */}
            <div className="rounded-xl bg-blue-50 p-5 border">
              <h3 className="mb-4 flex items-center gap-2 font-bold">
                <Filter className="h-5 w-5 text-blue-600" /> Danh mục
              </h3>

              <label className="flex gap-3 cursor-pointer">
                <input
                  type="radio"
                  checked={selectedCategory === "all"}
                  onChange={() => {
                    setSelectedCategory("all");
                    setCurrentPage(1);
                  }}
                />
                Tất cả sản phẩm
              </label>

              {allCategories.map((cat) => (
                <label key={cat._id} className="flex gap-3 cursor-pointer">
                  <input
                    type="radio"
                    checked={selectedCategory === cat.TenLoai}
                    onChange={() => {
                      setSelectedCategory(cat.TenLoai);
                      setCurrentPage(1);
                    }}
                  />
                  {cat.TenLoai}
                </label>
              ))}
            </div>

            {/* PRICE */}
            <div className="rounded-xl bg-purple-50 p-5 border">
              <h3 className="mb-4 font-bold">💰 Lọc giá</h3>

              {PRICE_RANGES.map((r) => (
                <label key={r.id} className="flex gap-3 cursor-pointer">
                  <input
                    type="radio"
                    checked={selectedPriceRange === r.id}
                    onChange={() => {
                      setSelectedPriceRange(r.id);
                      setCurrentPage(1);
                    }}
                  />
                  {r.label}
                </label>
              ))}
            </div>
          </div>
        </aside>

        {/* ===== MAIN ===== */}
        <div className="flex-1">
          <div className="mb-8 flex flex-col sm:flex-row justify-between">
            <div>
              <h1 className="text-3xl font-bold">
                {keyword ? `Kết quả cho "${keyword}"` : "Tất cả sản phẩm"}
              </h1>
              <p className="text-sm text-gray-600">
                {filteredProducts.length} sản phẩm
              </p>
            </div>

            {/* SORT */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="border px-4 py-2 rounded-lg"
              >
                <option value="popular">Phổ biến</option>
                <option value="price-low">Giá thấp → cao</option>
                <option value="price-high">Giá cao → thấp</option>
              </select>
              <ChevronDown className="absolute right-2 top-3 h-4 w-4 text-gray-600" />
            </div>
          </div>

          {/* PRODUCTS */}
          {loading ? (
            <div className="text-center py-10">Đang tải dữ liệu...</div>
          ) : error ? (
            <div className="text-center text-red-600">{error}</div>
          ) : paginated.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {paginated.map((p) => (
                <ProductCard key={p._id} product={p as any} />
              ))}
            </div>
          ) : (
            <div className="text-center py-10">
              Không tìm thấy sản phẩm phù hợp
            </div>
          )}

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-8 gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3 py-2 rounded-lg ${
                    currentPage === page
                      ? "bg-blue-600 text-white"
                      : "border hover:bg-gray-100"
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </Container>
  );
}
