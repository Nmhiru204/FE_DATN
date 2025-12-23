/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CreateNewsPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    image: "",
    content: "",
  });

  const submit = async () => {
    if (!form.title || !form.content) {
      alert("Vui lòng nhập đủ thông tin");
      return;
    }

    await fetch("http://localhost:5000/api/news", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    router.push("/admin/news");
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-3xl bg-white p-8 rounded-2xl shadow-sm">
        <h1 className="text-2xl font-bold mb-6">Thêm bài viết</h1>

        <div className="space-y-4">
          <input
            placeholder="Tiêu đề"
            className="w-full border rounded-xl px-4 py-3"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />

          <input
            placeholder="Link ảnh"
            className="w-full border rounded-xl px-4 py-3"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
          />

          <textarea
            placeholder="Nội dung bài viết"
            rows={6}
            className="w-full border rounded-xl px-4 py-3"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />

          <div className="flex gap-4">
            <button
              onClick={submit}
              className="px-6 py-3 bg-black text-white rounded-xl"
            >
              Đăng bài
            </button>

            <button
              onClick={() => router.back()}
              className="px-6 py-3 border rounded-xl"
            >
              Hủy
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
