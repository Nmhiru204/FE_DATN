/* eslint-disable @next/next/no-img-element */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function AdminNewsPage() {
  const [news, setNews] = useState<any[]>([]);

  const fetchNews = async () => {
    const res = await fetch("http://localhost:5000/api/news");
    const data = await res.json();
    setNews(data);
  };

  const deleteItem = async (id: string) => {
    if (!confirm("Xóa bài này?")) return;
    await fetch(`http://localhost:5000/api/news/${id}`, { method: "DELETE" });
    fetchNews();
  };

  useEffect(() => {
    fetchNews();
  }, []);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Tin tức</h1>
          <p className="text-gray-500 text-sm">Quản lý bài viết</p>
        </div>

        <Link
          href="/admin/news/create"
          className="px-5 py-2 bg-black text-white rounded-full hover:bg-gray-800"
        >
          + Thêm bài viết
        </Link>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-100 text-gray-600">
            <tr>
              <th className="p-4">Ảnh</th>
              <th className="p-4 text-left">Tiêu đề</th>
              <th className="p-4 text-center">Ngày</th>
              <th className="p-4 text-center">Trạng thái</th>
              <th className="p-4 text-center">Hành động</th>
            </tr>
          </thead>

          <tbody>
            {news.map((item) => (
              <tr key={item._id} className="border-t hover:bg-gray-50">
                <td className="p-4">
                  <img
                    src={item.image}
                    className="w-24 h-16 rounded-lg object-cover"
                  />
                </td>

                <td className="p-4 font-medium">
                  <Link
                    href={`/admin/news/${item._id}`}
                    className="hover:underline"
                  >
                    {item.title}
                  </Link>
                </td>

                <td className="p-4 text-center">
                  {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                </td>

                <td className="p-4 text-center">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold
                      ${
                        item.isPublished
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                  >
                    {item.isPublished ? "Đã duyệt" : "Chưa duyệt"}
                  </span>
                </td>

                <td className="p-4 text-center space-x-3">
                  <Link
                    href={`/admin/news/${item._id}`}
                    className="text-blue-600 hover:underline"
                  >
                    Xem
                  </Link>

                  <button
                    onClick={() => deleteItem(item._id)}
                    className="text-red-600 hover:underline"
                  >
                    Xóa
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
