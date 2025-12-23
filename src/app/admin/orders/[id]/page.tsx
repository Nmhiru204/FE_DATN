/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const token = Cookies.get("token");

  /* =========================
     FETCH ORDER DETAIL
  ========================= */
  const fetchOrder = async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/orders/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const json = await res.json();
      if (json.success) setOrder(json.data);
    } catch (err) {
      console.error("❌ Lỗi load order:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  /* =========================
     UPDATE STATUS (GIỮ NGUYÊN)
  ========================= */
  const updateStatus = async (orderId: string, newStatus: string) => {
    const ok = confirm(`Xác nhận chuyển trạng thái thành: ${textStatus(newStatus)}?`);
    if (!ok) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const json = await res.json();
      if (json.success) {
        alert("✔ Cập nhật trạng thái thành công!");
        fetchOrder();
      }
    } catch (err) {
      console.error("❌ Lỗi update status:", err);
    }
  };

  /* =========================
     STATUS TEXT
  ========================= */
  const textStatus = (status: string) => {
    switch (status) {
      case "pending":
        return "Chờ duyệt";
      case "confirmed":
        return "Đã xác nhận";
      case "shipped":
        return "Đang giao";
      case "delivered":
        return "Hoàn thành";
      case "canceled":
        return "Đã hủy";
      default:
        return status;
    }
  };

  if (loading) {
    return <p className="p-8 text-gray-500">⏳ Đang tải đơn hàng...</p>;
  }

  if (!order) {
    return <p className="p-8 text-red-500">❌ Không tìm thấy đơn hàng</p>;
  }

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-5xl mx-auto space-y-6">

        {/* ================= HEADER ================= */}
        <div className="flex items-center justify-between">
          <div>
            <button
              onClick={() => router.back()}
              className="text-sm text-gray-500 hover:text-black"
            >
              ← Quay lại
            </button>
            <h1 className="text-2xl font-bold mt-2">Chi tiết đơn hàng</h1>
          </div>

          {/* STATUS BADGE */}
          <span
            className={`inline-flex items-center justify-center min-w-[120px]
              px-4 py-1.5 rounded-full text-sm font-semibold
              ${
                order.status === "pending"
                  ? "bg-yellow-100 text-yellow-700"
                  : order.status === "confirmed"
                  ? "bg-blue-100 text-blue-700"
                  : order.status === "shipped"
                  ? "bg-purple-100 text-purple-700"
                  : order.status === "delivered"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
          >
            {textStatus(order.status)}
          </span>
        </div>

        {/* ================= INFO GRID ================= */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* CUSTOMER INFO */}
          <div className="bg-white rounded-2xl shadow p-6 space-y-2">
            <h2 className="font-semibold text-lg mb-2">
              Thông tin khách hàng
            </h2>

            <p>
              <strong>Khách:</strong>{" "}
              {order.idUser?.firstName} {order.idUser?.lastName}
            </p>

            <p>
              <strong>Email:</strong> {order.idUser?.email}
            </p>

            <p>
              <strong>Địa chỉ:</strong> {order.address}
            </p>

            <p>
              <strong>Thanh toán:</strong>{" "}
              {order.paymentMethod === "cod" ? "COD" : "Online"}
            </p>
          </div>

          {/* ORDER ACTION */}
          <div className="bg-white rounded-2xl shadow p-6 flex flex-col justify-between">
            <div>
              <h2 className="font-semibold text-lg mb-2">
                Tiến trình đơn hàng
              </h2>

              <p className="text-sm text-gray-500 mb-4">
                Cập nhật trạng thái theo tiến độ xử lý
              </p>
            </div>

            {/* ✅ GIỮ NGUYÊN LOGIC TIẾN TRÌNH */}
            {order.status !== "delivered" && order.status !== "canceled" && (
              <button
                onClick={() =>
                  updateStatus(
                    order._id,
                    order.status === "pending"
                      ? "confirmed"
                      : order.status === "confirmed"
                      ? "shipped"
                      : "delivered"
                  )
                }
                className="w-full py-3 rounded-xl bg-orange-500
                  hover:bg-orange-600 text-white font-semibold transition"
              >
                Tiến trình →
              </button>
            )}
          </div>
        </div>

        {/* ================= PRODUCTS ================= */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="font-semibold text-lg mb-4">Sản phẩm</h2>

          <div className="divide-y">
            {order.products.map((p: any, i: number) => (
              <div
                key={i}
                className="flex justify-between items-center py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{p.name}</p>
                  <p className="text-gray-500">
                    Số lượng: {p.quantity}
                  </p>
                </div>

                <div className="font-semibold">
                  {p.price.toLocaleString()}₫
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-6 text-xl font-bold text-orange-600">
            Tổng: {order.TotalPrice.toLocaleString()}₫
          </div>
        </div>
      </div>
    </div>
  );
}
