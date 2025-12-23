/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ProductPage() {
  const router = useRouter();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadAll = async () => {
    try {
      const res = await fetch("http://localhost:5000/products");
      const json = await res.json();
      if (json.success) setProducts(json.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const toggleHide = async (id: string) => {
    await fetch(`http://localhost:5000/products/hide/${id}`, {
      method: "PATCH",
    });
    loadAll();
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Sản phẩm
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Quản lý toàn bộ sản phẩm trong hệ thống
          </p>
        </div>

        <button
          onClick={() => router.push("/admin/products/create")}
          className="px-6 py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-gray-800 transition"
        >
          + Thêm sản phẩm
        </button>
      </div>

      {/* ================= TABLE ================= */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500">⏳ Đang tải dữ liệu...</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-gray-600">
                <th className="p-4 text-center w-12">#</th>
                <th className="p-4 text-left">Sản phẩm</th>
                <th className="p-4 text-center">Danh mục</th>
                <th className="p-4 text-center">Thương hiệu</th>
                <th className="p-4 text-right">Giá</th>
                <th className="p-4 text-center">SL</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p, i) => (
                <tr
                  key={p._id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  {/* STT */}
                  <td className="p-4 text-center text-gray-500">
                    {i + 1}
                  </td>

                  {/* PRODUCT */}
                  <td className="p-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={
                          p.images?.main ||
                          "https://via.placeholder.com/80x80?text=No+Image"
                        }
                        alt={p.TenDH}
                        className="w-14 h-14 rounded-xl object-cover border bg-gray-100"
                      />

                      <div>
                        <p className="font-medium leading-snug line-clamp-2">
                          {p.TenDH}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* CATEGORY */}
                  <td className="p-4 text-center">
                    {p.MaLoai?.TenLoai || "-"}
                  </td>

                  {/* BRAND */}
                  <td className="p-4 text-center">
                    {p.ThuongHieu?.TenTH || "-"}
                  </td>

                  {/* PRICE */}
                  <td className="p-4 text-right font-medium">
                    {p.Gia?.toLocaleString("vi-VN")} đ
                  </td>

                  {/* QUANTITY */}
                  <td className="p-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        p.SoLuong > 0
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {p.SoLuong}
                    </span>
                  </td>

                  {/* STATUS */}
                  <td className="p-4 text-center">
  <span
    className={`inline-flex items-center justify-center
      min-w-[80px] px-4 py-1.5
      rounded-full text-xs font-semibold
      leading-none whitespace-nowrap
      ${
        p.isHidden
          ? "bg-gray-200 text-gray-600"
          : "bg-emerald-100 text-emerald-700"
      }`}
  >
    {p.isHidden ? "Ẩn" : "Hiển thị"}
  </span>
</td>


                  {/* ACTION */}
                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() =>
                          router.push(`/admin/products/${p._id}`)
                        }
                        className="px-4 py-1 rounded-full border text-xs hover:bg-black hover:text-white transition"
                      >
                        Sửa
                      </button>

                      <button
                        onClick={() => toggleHide(p._id)}
                        className="px-4 py-1 rounded-full border text-xs hover:bg-gray-100"
                      >
                        {p.isHidden ? "Hiện" : "Ẩn"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
