/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";

type ReviewType = {
  _id: string;
  rating: number;
  comment: string;
  hidden?: boolean;

  orderId?: string;
  userId?: { firstName?: string; lastName?: string; email?: string };
  productName?: string; // <-- TenDH lấy từ order
};

export default function AdminReviewPage() {
  const [reviews, setReviews] = useState<ReviewType[]>([]);
  const [loading, setLoading] = useState(true);

  const API = "http://localhost:5000/api/admin/reviews";

  // Lấy token ở cookie
  const token = (() => {
    const c = document.cookie.split("; ").reduce((acc: any, cur) => {
      const [k, ...v] = cur.split("=");
      acc[k] = decodeURIComponent(v.join("="));
      return acc;
    }, {});
    return c.token;
  })();

  async function fetchReviews() {
    setLoading(true);

    try {
      const res = await fetch(API, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();

      if (data.success) {
        setReviews(data.data);
      }
    } catch (err) {
      console.error("ERROR FETCHING REVIEWS:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReviews();
  }, []);

  async function toggleHidden(id: string) {
    try {
      const res = await fetch(`${API}/${id}/toggle`, {
        method: "PATCH",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();
      if (data.success) fetchReviews();
    } catch (err) {
      console.error("TOGGLE ERROR:", err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Bạn có chắc muốn xóa đánh giá này?")) return;

    try {
      const res = await fetch(`${API}/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
      });

      const data = await res.json();
      if (data.success) fetchReviews();
    } catch (err) {
      console.error("DELETE ERROR:", err);
    }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Quản lý Đánh giá</h1>

      <div className="bg-white rounded shadow">
        {loading ? (
          <div className="p-4">Đang tải...</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Người dùng</th>
               
                <th className="p-2 border">Mã đơn</th>
                <th className="p-2 border">Đánh giá</th>
                <th className="p-2 border">Bình luận</th>
                <th className="p-2 border">Ẩn?</th>
                <th className="p-2 border">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {reviews.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    Không có đánh giá nào
                  </td>
                </tr>
              ) : (
                reviews.map((r) => (
                  <tr key={r._id}>
                    {/* Người dùng */}
                    <td className="p-2 border">
                      {r.userId?.firstName
                        ? `${r.userId.firstName} ${r.userId.lastName}`
                        : r.userId?.email}
                    </td>

                  

                    {/* Mã đơn */}
                    <td className="p-2 border">{r.orderId ?? "-"}</td>

                    {/* Rating */}
                    <td className="p-2 border">{r.rating} ⭐</td>

                    {/* Bình luận */}
                    <td className="p-2 border">{r.comment}</td>

                    {/* Hidden */}
                    <td className="p-2 border">
                      {r.hidden ? (
                        <span className="text-red-600 font-semibold">Đã ẩn</span>
                      ) : (
                        <span className="text-green-600 font-semibold">Hiện</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-2 border">
                      <button
                        onClick={() => toggleHidden(r._id)}
                        className="px-3 py-1 bg-yellow-500 text-white rounded mr-2"
                      >
                        Ẩn/Hiện
                      </button>

                      <button
                        onClick={() => handleDelete(r._id)}
                        className="px-3 py-1 bg-red-600 text-white rounded"
                      >
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
