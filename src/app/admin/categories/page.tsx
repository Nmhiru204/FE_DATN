/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function CategoryPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    const res = await fetch("http://localhost:5000/categories");
    const json = await res.json();
    if (json.success) setCategories(json.data);
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const toggleHide = async (id: string) => {
    await fetch(`http://localhost:5000/categories/hide/${id}`, {
      method: "PATCH",
    });
    fetchCategories();
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Danh mục
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Quản lý các danh mục sản phẩm trong hệ thống
          </p>
        </div>

        <Link
          href="/admin/categories/create"
          className="px-6 py-3 rounded-full bg-black text-white text-sm font-semibold hover:bg-gray-800 transition"
        >
          + Thêm danh mục
        </Link>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500">Đang tải...</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-100 text-gray-600">
                <th className="p-4 text-left">#</th>
                <th className="p-4 text-left">Tên danh mục</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {categories.map((cat, i) => (
                <tr
                  key={cat._id}
                  className="border-t hover:bg-gray-50 transition"
                >
                  <td className="p-4">{i + 1}</td>

                  <td className="p-4 font-medium">
                    {cat.TenLoai}
                  </td>

                  <td className="p-4 text-center">
                    <span
                      className={`px-4 py-1 rounded-full text-xs font-semibold ${
                        cat.isHidden
                          ? "bg-gray-200 text-gray-600"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {cat.isHidden ? "Ẩn" : "Hiển thị"}
                    </span>
                  </td>

                  <td className="p-4 text-center">
                    <div className="flex justify-center gap-2">
                      <Link
                        href={`/admin/categories/${cat._id}`}
                        className="px-4 py-1 rounded-full border text-xs hover:bg-black hover:text-white transition"
                      >
                        Chỉnh sửa
                      </Link>

                      <button
                        onClick={() => toggleHide(cat._id)}
                        className="px-4 py-1 rounded-full border text-xs hover:bg-gray-100"
                      >
                        {cat.isHidden ? "Hiện" : "Ẩn"}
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
