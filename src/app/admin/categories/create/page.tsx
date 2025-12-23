/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateCategoryPage() {
  const router = useRouter();
  const [name, setName] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!name.trim()) return;

    await fetch("http://localhost:5000/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ TenLoai: name }),
    });

    router.push("/admin/categories");
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-2xl mx-auto">
        {/* HEADER */}
        <div className="mb-8">
          <Link href="/admin/categories" className="text-sm text-gray-500">
            ← Quay lại
          </Link>
          <h1 className="text-3xl font-bold mt-2">
            Thêm danh mục
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            Tạo danh mục mới để phân loại sản phẩm
          </p>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl shadow-sm p-8 space-y-6"
        >
          <div>
            <label className="text-sm font-semibold">
              Tên danh mục
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Đồng hồ nam"
              className="mt-2 w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-black outline-none"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 py-3 bg-black text-white rounded-xl font-semibold hover:bg-gray-800 transition"
            >
              Tạo danh mục
            </button>

            <Link
              href="/admin/categories"
              className="flex-1 py-3 text-center rounded-xl border hover:bg-gray-100 transition"
            >
              Hủy
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
