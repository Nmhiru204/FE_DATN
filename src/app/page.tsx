/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-html-link-for-pages */

import Image from "next/image";
import Container from "@/components/Container";
import ProductCard from "@/components/ProductCard";
import Hero from "@/components/hero";

// ===== types =====
type ApiBrand = { _id: string; TenTH: string; Logo?: string };
type ApiCategory = { _id: string; TenLoai: string };
type ApiProduct = {
  _id: string;
  TenDH: string;
  Gia: number;
  SoLuong: number;
  ThuongHieu: ApiBrand | string;
  MaLoai: ApiCategory | string;
  images?: string[];
};

// ===== Detect API BASE =====
const RAW_BASE = process.env.NEXT_PUBLIC_API_BASE_URL || "https://api.magicwatchesstore.io.vn";

const API_BASE =
  process.env.NODE_ENV === "development"
    ? RAW_BASE.replace("https://", "http://")
    : RAW_BASE;

// ===== Helpers =====
function slugify(input: string) {
  return input
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function adaptProduct(p: ApiProduct) {
  const brand =
    typeof p.ThuongHieu === "string" ? undefined : p.ThuongHieu?.TenTH;
  const category =
    typeof p.MaLoai === "string" ? undefined : p.MaLoai?.TenLoai;

  return {
    _id: p._id,
    name: p.TenDH,
    price: p.Gia,
    quantity: p.SoLuong,
    brand,
    category,
    image: p.images?.main ?? "/img/placeholder.webp", // ✅ FIX
    raw: p,
  };
}


async function fetchJson<T>(url: string): Promise<T | null> {
  try {
    const res = await fetch(url, { cache: "no-store" });

    if (!res.ok) return null;

    const json = await res.json();
    if (json?.success && Array.isArray(json.data)) return json.data;

    return null;
  } catch {
    return null;
  }
}

async function getHomeData() {
  const [products, brands] = await Promise.all([
    fetchJson<ApiProduct[]>(`${API_BASE}/products`),
    fetchJson<ApiBrand[]>(`${API_BASE}/brands`),
  ]);

  const list = products ?? [];
  const brandList = brands ?? [];

  return {
    bestSellers: list.slice(0, 8).map(adaptProduct),
    featured: list.slice(8, 14).map(adaptProduct),
    topBrands: brandList.slice(0, 5),
  };
}

// ===== PAGE =====
export default async function HomePage() {
  const { bestSellers, featured, topBrands } = await getHomeData();

  return (
    <>
      <Hero />

      {/* Best sellers */}
      <section id="banchay" className="mt-10">
        <Container>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Đồng hồ bán chạy</h2>
            <a href="/products" className="text-sm text-gray-600 hover:text-black">
              Xem tất cả
            </a>
          </div>

          {bestSellers.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {bestSellers.map((p) => (
                <ProductCard key={p._id} product={p as any} />
              ))}
            </div>
          ) : (
            <div className="card p-6 text-center text-gray-500">
              Chưa có sản phẩm — vui lòng thêm vào MongoDB.
            </div>
          )}
        </Container>
      </section>

      {/* Banner */}
      <section className="mt-16 bg-gradient-to-r from-yellow-50 to-orange-100">
        <Container className="py-10 text-center">
          <h2 className="mb-3 text-2xl font-bold text-gray-800">
            🎁 Ưu đãi tháng này – Giảm đến 30%
          </h2>
          <p className="mb-6 text-gray-600">
            Đặt mua ngay để nhận ưu đãi độc quyền và quà tặng từ TimeWatch.
          </p>

          <a href="/products" className="btn-primary">Xem khuyến mãi</a>
        </Container>
      </section>

    
      {/* Featured */}
      <section id="noibat" className="mt-16">
  <Container>
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-xl font-bold">Nổi bật</h2>
      <a href="/products" className="text-sm text-gray-600 hover:text-black">
        Xem tất cả
      </a>
    </div>

    {/* SỬA ĐỔI Ở ĐÂY: Dùng slice(0, 2) để chỉ lấy 2 sản phẩm đầu tiên */}
    {featured.length > 0 ? (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {featured.slice(0, 4).map((p) => (
          <ProductCard key={p._id} product={p as any} />
        ))}
      </div>
    ) : (
      <div className="card p-6 text-center text-gray-500">
        Chưa đủ dữ liệu để hiển thị mục này.
      </div>
    )}
  </Container>
</section>

      {/* Brands */}
    {/* Brands */}
<section className="mt-14 mb-20">
  <Container>

    {/* Title */}
    <h2 className="text-2xl font-bold text-center mb-8">
      Các thương hiệu đồng hồ
    </h2>

    {topBrands.length > 0 ? (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6 place-items-center">
        {topBrands.map((b) => (
          <a
            key={b._id}
            href={`/products?brand=${encodeURIComponent(b.TenTH)}`}
            className="
              group w-32 h-32 flex flex-col items-center justify-center 
              rounded-2xl bg-white border border-gray-200 shadow-sm
              hover:shadow-xl hover:border-orange-400 hover:-translate-y-1
              transition-all duration-300 cursor-pointer
            "
          >
            {/* Logo */}
            <div className="relative w-14 h-14">
              {b.Logo ? (
                <Image
                  src={b.Logo}
                  alt={b.TenTH}
                  fill
                  className="object-contain group-hover:scale-110 transition"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-gray-500">
                  No Logo
                </div>
              )}
            </div>

            {/* Name */}
            <span className="mt-3 text-sm font-semibold text-gray-700 group-hover:text-orange-500">
              {b.TenTH}
            </span>
          </a>
        ))}
      </div>
    ) : (
      <div className="card p-6 text-center text-gray-500">
        Chưa có thương hiệu — thêm data trong collection <b>brands</b>.
      </div>
    )}
  </Container>
</section>

    </>
  );
}
