/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { format } from "date-fns";
import { vi } from "date-fns/locale";

export default function OrderHistoryPage() {
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [isPopUpOpen, setIsPopUpOpen] = useState(false);

  const [openReview, setOpenReview] = useState<any>(null);
  const [rate, setRate] = useState<number>(0);
  const [content, setContent] = useState<string>("");

  const token = Cookies.get("token");

  // LẤY USER
  useEffect(() => {
    if (!token) return;

    const fetchUser = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/users/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (data.success) setUser(data.data);
      } catch {}
    };

    fetchUser();
  }, [token]);

  // LẤY ĐƠN HÀNG
  useEffect(() => {
    if (!token) return;

    const fetchOrders = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/orders/my-orders", {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (data.success) setOrders(data.data);
        else setError("Không tải được đơn hàng.");
      } catch {
        setError("Lỗi kết nối server.");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [token]);

  // MỞ POPUP XEM CHI TIẾT
  const handleXemChiTiet = (id: string) => {
    const selectedOrder = orders.find((o) => o._id === id);
    if (selectedOrder) {
      setOrderDetails(selectedOrder);
      setIsPopUpOpen(true);
    }
  };

  // GỬI ĐÁNH GIÁ
  const handleSendReview = async () => {
    if (!user || !user._id) return alert("Không tìm thấy user!");

    const res = await fetch("http://localhost:5000/api/reviews/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: user._id,
        productId: openReview.productId,
        orderId: openReview.orderId,
        rating: rate,
        comment: content,
      }),
    });

    const data = await res.json();

    if (data.success) {
      alert("Đánh giá thành công!");
      setOpenReview(null);
      setRate(0);
      setContent("");
    } else alert("Gửi đánh giá thất bại!");
  };

  // UI
  if (loading) return <div className="p-10 text-xl">⏳ Đang tải...</div>;
  if (error) return <div className="p-10 text-red-600">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">📦 Lịch sử đơn hàng</h1>

      {orders.length === 0 ? (
        <p>Không có đơn hàng nào.</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="p-5 bg-white shadow rounded-xl mb-6">
            <div className="flex justify-between">
              <h2 className="font-semibold text-lg">
                Mã đơn: {order._id.slice(-8)}
              </h2>

              <button
                onClick={() => handleXemChiTiet(order._id)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg"
              >
                Xem chi tiết
              </button>
            </div>

            <p className="mt-2 text-gray-600">
              Ngày đặt:{" "}
              <b>
                {format(new Date(order.createdAt), "dd/MM/yyyy - HH:mm", {
                  locale: vi,
                })}
              </b>
            </p>

            <p className="mt-1 text-gray-700">
              Tổng tiền:{" "}
              <b className="text-orange-600">
                {order.TotalPrice.toLocaleString("vi-VN")}₫
              </b>
            </p>

            <h3 className="mt-3 font-medium">Sản phẩm:</h3>
            <ul className="space-y-3 mt-2">
              {order.products?.map((item: any, i: number) => {
                const productId =
                  item.productId || item._id || item.product?._id;

                return (
                  <li key={i}>
                    <p>
                      {item.name} × {item.quantity}
                    </p>
                    <p className="font-medium">
                      {(item.price * item.quantity).toLocaleString("vi-VN")}₫
                    </p>

                    {(order.status === "delivered" ||
                      order.status === "confirmed") && (
                      <button
                        onClick={() =>
                          setOpenReview({
                            productId,
                            orderId: order._id,
                            name: item.name,
                          })
                        }
                        className="mt-2 px-3 py-1 bg-yellow-400 rounded"
                      >
                        Đánh giá sản phẩm
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}

      {/* ==================== POPUP ĐÁNH GIÁ — STYLE ĐỒNG BỘ ==================== */}
      {openReview && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          {/* overlay */}
          <div
            className="absolute inset-0"
            onClick={() => setOpenReview(null)}
          />

          {/* modal */}
          <div className="relative bg-white rounded-xl shadow-xl w-[90%] max-w-lg p-6 z-10">
            <h2 className="text-xl font-semibold mb-2">Đánh giá sản phẩm</h2>

            <p className="text-gray-700 mb-3">{openReview.name}</p>

            {/* RATING */}
            <div className="text-2xl mb-4 flex gap-1">
              {[1, 2, 3, 4, 5].map((s) => (
                <span
                  key={s}
                  className={`cursor-pointer ${
                    s <= rate ? "text-yellow-500" : "text-gray-300"
                  }`}
                  onClick={() => setRate(s)}
                >
                  ★
                </span>
              ))}
            </div>

            <textarea
              rows={4}
              className="w-full border p-3 rounded-lg focus:outline-none focus:ring focus:ring-blue-300 mb-4"
              placeholder="Hãy chia sẻ cảm nhận của bạn..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />

            {/* ACTION */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setOpenReview(null)}
                className="px-4 py-2 bg-gray-300 rounded-lg hover:bg-gray-400"
              >
                Đóng
              </button>

              <button
                onClick={handleSendReview}
                className="px-4 py-2 bg-blue-600 rounded-lg text-white hover:bg-blue-700"
              >
                Gửi đánh giá
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== POPUP XEM CHI TIẾT ==================== */}
      {isPopUpOpen && orderDetails && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="absolute inset-0" onClick={() => setIsPopUpOpen(false)} />

          <div className="relative bg-white rounded-xl shadow-xl w-[90%] max-w-3xl p-6 z-10">
            <div className="flex justify-between">
              <div>
                <h2 className="text-xl font-semibold">Chi tiết đơn hàng</h2>
                <p className="text-sm text-gray-500">
                  Mã đơn: <b>{orderDetails._id}</b>
                </p>
                <p className="text-sm text-gray-500">
                  Ngày:{" "}
                  {new Date(orderDetails.createdAt).toLocaleString("vi-VN")}
                </p>
              </div>

              <div className="text-right">
                <p className="text-sm">Tổng tiền</p>
                <p className="text-lg font-bold text-orange-600">
                  {Number(orderDetails.TotalPrice).toLocaleString("vi-VN")}₫
                </p>
              </div>
            </div>

            <hr className="my-4" />

            {/* Danh sách sản phẩm */}
            <div className="max-h-72 overflow-auto space-y-3">
              {orderDetails.products?.map((p: any, idx: number) => {
                const name = p.name || p.product?.name || "Sản phẩm";
                const qty = p.quantity ?? 1;
                const price = p.price ?? 0;
                return (
                  <div
                    key={idx}
                    className="flex justify-between bg-gray-50 p-3 rounded"
                  >
                    <div>
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-gray-600">Số lượng: {qty}</p>
                    </div>

                    <p className="font-medium">
                      {(price * qty).toLocaleString("vi-VN")}₫
                    </p>
                  </div>
                );
              })}
            </div>

            <hr className="my-4" />

            <div className="flex justify-end">
              <button
                onClick={() => setIsPopUpOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}