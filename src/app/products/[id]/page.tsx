/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Image from "next/image";
import Container from "@/components/Container";
import AddToCartButton from "../AddToCartButton";
import { notFound } from "next/navigation";
import { useEffect, useState } from "react";

/* ===============================
   API BASE
================================ */
function getApiBase() {
  const raw =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    "https://api.magicwatchesstore.io.vn";

  if (
    typeof window !== "undefined" &&
    window.location.hostname === "localhost"
  ) {
    return raw.replace("https://", "http://");
  }

  return raw;
}

export default function ProductDetail({
  params,
}: {
  params: { id: string };
}) {
  const [product, setProduct] = useState<any>(null);
  const [activeImage, setActiveImage] = useState<string | null>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const base = getApiBase();

        /* ===== CHI TIẾT ===== */
        const res = await fetch(`${base}/products/${params.id}`, {
          cache: "no-store",
        });

        if (!res.ok) return notFound();

        const json = await res.json();
        if (!json?.success || !json?.data) return notFound();

        const p = json.data;

        const prod = {
          id: p._id,
          name: p.TenDH,
          price: p.Gia,
          mainImage: p.images?.main ?? "/img/placeholder.webp",
          gallery: Array.isArray(p.images?.gallery) ? p.images.gallery : [],
          brand:
            typeof p.ThuongHieu === "object" ? p.ThuongHieu?.TenTH : "",
          category:
            typeof p.MaLoai === "object" ? p.MaLoai?.TenLoai : "",
          description: p.MoTa ?? "",
          qty: 1,
        };

        setProduct(prod);
        setActiveImage(prod.mainImage);

        /* ===== LIÊN QUAN ===== */
        const relRes = await fetch(`${base}/products`, {
          cache: "no-store",
        });

        const relJson = await relRes.json();

        if (relJson?.success && Array.isArray(relJson.data)) {
          const sameCategory = relJson.data
            .filter(
              (x: any) =>
                x._id !== p._id &&
                x.MaLoai?._id === p.MaLoai?._id
            )
            .slice(0, 4);

          setRelated(sameCategory);
        }
      } catch (err) {
        console.error("❌ Lỗi fetch chi tiết:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [params.id]);

  if (loading)
    return (
      <div className="text-center py-24 text-gray-400">
        Đang tải sản phẩm...
      </div>
    );

  if (!product) return notFound();

  return (
    <Container className="py-14 bg-white">
      {/* ================= MAIN ================= */}
      <div className="grid lg:grid-cols-2 gap-16 items-start">
        {/* ================= GALLERY ================= */}
        <div className="space-y-6">
          {/* Main Image */}
          <div className="flex justify-center bg-[#f7f7f7] rounded-3xl shadow-lg p-6">
            <div className="relative w-full max-w-[520px] aspect-square rounded-2xl overflow-hidden">
              <Image
                src={activeImage ?? product.mainImage}
                alt={product.name}
                fill
                priority
                className="object-contain"
              />
            </div>
          </div>

          {/* Thumbnails */}
          {[product.mainImage, ...product.gallery].length > 1 && (
            <div className="flex gap-4 overflow-x-auto pb-2">
              {[product.mainImage, ...product.gallery].map(
                (img: string, i: number) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    className={`relative min-w-[100px] h-[100px] rounded-xl overflow-hidden border transition
                    ${
                      activeImage === img
                        ? "border-orange-500 ring-2 ring-orange-200"
                        : "border-gray-200 hover:border-gray-400"
                    }`}
                  >
                    <Image
                      src={img}
                      alt=""
                      fill
                      className="object-cover hover:scale-110 transition"
                    />
                  </button>
                )
              )}
            </div>
          )}
        </div>

        {/* ================= INFO ================= */}
        <div className="space-y-6">
          <div className="text-sm text-gray-400">
            Trang chủ /{" "}
            <span className="text-gray-700">{product.category}</span>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight">
            {product.name}
          </h1>

          {product.brand && (
            <p className="text-sm">
              Thương hiệu:{" "}
              <span className="font-semibold">{product.brand}</span>
            </p>
          )}

          <p className="text-4xl font-bold text-orange-600">
            {product.price.toLocaleString("vi-VN")}đ
          </p>

          <div className="pt-6 border-t">
            <h2 className="font-semibold mb-2">Mô tả sản phẩm</h2>
            {product.description ? (
              <p className="text-gray-600 leading-relaxed">
                {product.description}
              </p>
            ) : (
              <p className="italic text-gray-400">Chưa có mô tả.</p>
            )}
          </div>

          <div className="flex gap-4 pt-4">
            <AddToCartButton item={product} />
            <button className="px-8 py-3 border border-black rounded-full hover:bg-black hover:text-white transition">
              Mua ngay
            </button>
          </div>
        </div>
      </div>

      {/* ================= RELATED ================= */}
      {related.length > 0 && (
        <div className="mt-24 pt-12 border-t">
          <h2 className="text-xl font-semibold mb-8">
            Sản phẩm liên quan
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-8">
            {related.map((item) => (
              <div
                key={item._id}
                className="group border rounded-2xl overflow-hidden hover:shadow-lg transition"
              >
                <div className="relative aspect-square bg-[#f7f7f7] p-4">
                  <Image
                    src={item.images?.main ?? "/img/placeholder.webp"}
                    alt={item.TenDH}
                    fill
                    className="object-contain group-hover:scale-105 transition"
                  />
                </div>

                <div className="p-4 space-y-2">
                  <p className="text-sm font-medium line-clamp-2">
                    {item.TenDH}
                  </p>
                  <p className="text-orange-600 font-semibold">
                    {item.Gia?.toLocaleString("vi-VN")}đ
                  </p>
                  <a
                    href={`/products/${item._id}`}
                    className="block mt-3 text-center rounded-full border border-black py-2 text-sm hover:bg-black hover:text-white transition"
                  >
                    Xem sản phẩm
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </Container>
  );
}
