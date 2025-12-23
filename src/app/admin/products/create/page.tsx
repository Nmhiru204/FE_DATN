/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";

const MAX_IMAGES = 5;

/* =======================
   IMAGE BOX
======================= */
function ImageBox({
  file,
  onChange,
  label,
  big = false,
}: {
  file: File | null;
  onChange: (f: File) => void;
  label: string;
  big?: boolean;
}) {
  const [preview, setPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!file) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <label
      className={`border-2 border-dashed rounded-lg cursor-pointer
      flex items-center justify-center text-center bg-gray-50 overflow-hidden
      hover:bg-gray-100 transition
      ${big ? "h-64" : "h-32"}`}
    >
      {preview ? (
        <img src={preview} className="object-cover w-full h-full" />
      ) : (
        <span className="text-sm text-gray-500">{label}</span>
      )}

      <input
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => {
          if (e.target.files?.[0]) onChange(e.target.files[0]);
        }}
      />
    </label>
  );
}

export default function CreateProductPage() {
  const router = useRouter();

  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);

  /* =======================
     FORM
  ======================= */
  const [form, setForm] = useState({
    TenDH: "",
    Gia: "",
    SoLuong: "",
    ThuongHieu: "",
    MaLoai: "",
  });

  /* =======================
     IMAGES
  ======================= */
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [subImages, setSubImages] = useState<(File | null)[]>([]);

  /* =======================
     LOAD DATA
  ======================= */
  useEffect(() => {
    Promise.all([
      fetch("http://localhost:5000/categories").then((r) => r.json()),
      fetch("http://localhost:5000/brands").then((r) => r.json()),
    ]).then(([c, b]) => {
      setCategories(c.data || []);
      setBrands(b.data || []);
    });
  }, []);

  /* =======================
     ADD SUB IMAGE
  ======================= */
  const addSubImage = () => {
    if (subImages.length >= MAX_IMAGES - 1) return;
    setSubImages([...subImages, null]);
  };

  /* =======================
     SUBMIT
  ======================= */
  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !form.TenDH ||
      !form.Gia ||
      !form.SoLuong ||
      !form.MaLoai ||
      !form.ThuongHieu
    ) {
      alert("Vui lòng nhập đầy đủ thông tin!");
      return;
    }

    if (!mainImage) {
      alert("Vui lòng chọn ảnh chính sản phẩm!");
      return;
    }

    const fd = new FormData();

    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    // ⭐ ảnh chính trước
    fd.append("image", mainImage);

    // ⭐ ảnh phụ
    subImages.forEach((img) => {
      if (img) fd.append("image", img);
    });

    const res = await fetch("http://localhost:5000/products", {
      method: "POST",
      body: fd,
    });

    const json = await res.json();

    if (json.success) {
      router.push("/admin/products");
    } else {
      alert(json.message || "Thêm sản phẩm thất bại");
    }
  };

  return (
    <div className="p-8">
      {/* HEADER */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/products"
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ChevronLeft size={24} />
        </Link>
        <div>
          <h1 className="text-3xl font-bold">Thêm sản phẩm mới</h1>
          <p className="text-gray-500">Tạo một sản phẩm mới cho cửa hàng</p>
        </div>
      </div>

      <form onSubmit={handleAddProduct}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* BASIC INFO */}
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h2 className="font-semibold text-lg">Thông tin cơ bản</h2>

              <div>
                <label className="font-medium">Tên sản phẩm</label>
                <input
                  className="w-full mt-1 px-4 py-2 border rounded-lg"
                  value={form.TenDH}
                  onChange={(e) =>
                    setForm({ ...form, TenDH: e.target.value })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-medium">Danh mục</label>
                  <select
                    className="w-full mt-1 px-4 py-2 border rounded-lg"
                    value={form.MaLoai}
                    onChange={(e) =>
                      setForm({ ...form, MaLoai: e.target.value })
                    }
                  >
                    <option value="">-- Chọn danh mục --</option>
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.TenLoai}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-medium">Thương hiệu</label>
                  <select
                    className="w-full mt-1 px-4 py-2 border rounded-lg"
                    value={form.ThuongHieu}
                    onChange={(e) =>
                      setForm({ ...form, ThuongHieu: e.target.value })
                    }
                  >
                    <option value="">-- Chọn thương hiệu --</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.TenTH}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* PRICE & STOCK */}
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h2 className="font-semibold text-lg">Giá & Kho hàng</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-medium">Giá bán (đ)</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-4 py-2 border rounded-lg"
                    value={form.Gia}
                    onChange={(e) =>
                      setForm({ ...form, Gia: e.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="font-medium">Tồn kho</label>
                  <input
                    type="number"
                    className="w-full mt-1 px-4 py-2 border rounded-lg"
                    value={form.SoLuong}
                    onChange={(e) =>
                      setForm({ ...form, SoLuong: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <div className="space-y-6">
            {/* IMAGES */}
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h2 className="font-semibold text-lg">Hình ảnh sản phẩm</h2>

              <ImageBox
                big
                file={mainImage}
                onChange={setMainImage}
                label="Ảnh chính sản phẩm"
              />

              <div className="grid grid-cols-2 gap-4">
                {subImages.map((img, idx) => (
                  <ImageBox
                    key={idx}
                    file={img}
                    onChange={(f) => {
                      const copy = [...subImages];
                      copy[idx] = f;
                      setSubImages(copy);
                    }}
                    label={`Ảnh phụ ${idx + 1}`}
                  />
                ))}

                {subImages.length < MAX_IMAGES - 1 && (
                  <button
                    type="button"
                    onClick={addSubImage}
                    className="border-2 border-dashed rounded-lg h-32
                    flex items-center justify-center text-gray-400
                    hover:bg-gray-100 transition"
                  >
                    <Plus />
                  </button>
                )}
              </div>

              <p className="text-xs text-gray-500">
                Tối đa {MAX_IMAGES} ảnh (1 ảnh chính + {MAX_IMAGES - 1} ảnh phụ)
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-black text-white rounded-lg font-semibold"
            >
              Tạo sản phẩm
            </button>

            <button
              type="button"
              onClick={() => router.push("/admin/products")}
              className="w-full py-3 border rounded-lg"
            >
              Hủy
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
