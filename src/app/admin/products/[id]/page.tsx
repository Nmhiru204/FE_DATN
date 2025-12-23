/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/* =======================
   IMAGE BOX
======================= */
function ImageBox({
  file,
  url,
  onChange,
  label,
  big = false,
}: {
  file: File | null;
  url?: string;
  onChange: (f: File) => void;
  label: string;
  big?: boolean;
}) {
  const preview = file
    ? URL.createObjectURL(file)
    : url || "";

  return (
    <label
      className={`border-2 border-dashed rounded-lg cursor-pointer 
      flex items-center justify-center text-center bg-gray-50 overflow-hidden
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

export default function EditProductPage() {
  const router = useRouter();
  const { id } = useParams();

  const [loading, setLoading] = useState(true);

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
     IMAGE STATE
  ======================= */
  const [mainImage, setMainImage] = useState<File | null>(null);
  const [subImages, setSubImages] = useState<(File | null)[]>([null, null]);

  const [oldImages, setOldImages] = useState<string[]>([]);

  /* =======================
     LOAD DATA
  ======================= */
  useEffect(() => {
    if (!id) return;

    Promise.all([
      fetch(`http://localhost:5000/products/${id}`).then((r) => r.json()),
      fetch("http://localhost:5000/categories").then((r) => r.json()),
      fetch("http://localhost:5000/brands").then((r) => r.json()),
    ]).then(([p, c, b]) => {
      if (p.success) {
        const d = p.data;
        setForm({
          TenDH: d.TenDH,
          Gia: d.Gia,
          SoLuong: d.SoLuong,
          ThuongHieu: d.ThuongHieu?._id,
          MaLoai: d.MaLoai?._id,
        });
        setOldImages(d.images || []);
      }
      setCategories(c.data || []);
      setBrands(b.data || []);
      setLoading(false);
    });
  }, [id]);

  /* =======================
     UPDATE
  ======================= */
  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));

    // ⭐ Nếu có chọn ảnh mới → replace toàn bộ
    if (mainImage) fd.append("image", mainImage);
    subImages.forEach((img) => {
      if (img) fd.append("image", img);
    });

    const res = await fetch(`http://localhost:5000/products/${id}`, {
      method: "PUT",
      body: fd,
    });

    const json = await res.json();

    if (json.success) {
      alert("Cập nhật thành công!");
      router.push("/admin/products");
    } else {
      alert(json.message || "Cập nhật thất bại!");
    }
  };

  if (loading) return <div className="p-8">Đang tải dữ liệu...</div>;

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
          <h1 className="text-3xl font-bold">Chỉnh sửa sản phẩm</h1>
          <p className="text-gray-500">ID sản phẩm: {id}</p>
        </div>
      </div>

      <form onSubmit={handleUpdateProduct}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">
            {/* BASIC */}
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
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>
                        {b.TenTH}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* PRICE */}
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h2 className="font-semibold text-lg">Giá & Kho</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-medium">Giá bán</label>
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
            <div className="bg-white rounded-xl shadow p-6 space-y-4">
              <h2 className="font-semibold text-lg">Hình ảnh sản phẩm</h2>

              <ImageBox
                big
                file={mainImage}
                url={oldImages[0]}
                onChange={setMainImage}
                label="Ảnh chính"
              />

              <div className="grid grid-cols-2 gap-4">
                <ImageBox
                  file={subImages[0]}
                  url={oldImages[1]}
                  onChange={(f) => setSubImages([f, subImages[1]])}
                  label="Ảnh phụ 1"
                />
                <ImageBox
                  file={subImages[1]}
                  url={oldImages[2]}
                  onChange={(f) => setSubImages([subImages[0], f])}
                  label="Ảnh phụ 2"
                />
              </div>

              <p className="text-xs text-gray-500">
                Nếu chọn ảnh mới, toàn bộ ảnh cũ sẽ được thay thế
              </p>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-black text-white rounded-lg font-semibold"
            >
              Cập nhật sản phẩm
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
