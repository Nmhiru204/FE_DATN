/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";

export default function OrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filteredOrders, setFilteredOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | string>("all");

  const token = Cookies.get("token");

  /* ================= FETCH ================= */
  const fetchOrders = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setOrders(json.data);
        setFilteredOrders(json.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  /* ================= STATUS ================= */
  const statusText: any = {
    pending: "Chờ duyệt",
    confirmed: "Đã xác nhận",
    shipped: "Đang giao",
    delivered: "Hoàn thành",
    canceled: "Đã hủy",
  };

  const statusColor: any = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    shipped: "bg-purple-100 text-purple-700",
    delivered: "bg-green-100 text-green-700",
    canceled: "bg-red-100 text-red-700",
  };

  const badge = (status: string) => (
    <span
      className={`inline-flex min-w-[110px] justify-center px-3 py-1.5 rounded-full text-xs font-semibold ${statusColor[status]}`}
    >
      {statusText[status]}
    </span>
  );

  /* ================= FILTER ================= */
  const applyFilter = (status: string) => {
    setStatusFilter(status);
    status === "all"
      ? setFilteredOrders(orders)
      : setFilteredOrders(orders.filter((o) => o.status === status));
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Đơn hàng</h1>
        <p className="text-sm text-gray-500">
          Quản lý và theo dõi trạng thái đơn hàng
        </p>
      </div>

      {/* FILTER */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          ["all", "Tất cả"],
          ["pending", "Chờ duyệt"],
          ["confirmed", "Đã xác nhận"],
          ["shipped", "Đang giao"],
          ["delivered", "Hoàn thành"],
          ["canceled", "Đã hủy"],
        ].map(([key, label]) => (
          <button
            key={key}
            onClick={() => applyFilter(key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition
              ${
                statusFilter === key
                  ? "bg-black text-white"
                  : "bg-white border hover:bg-gray-100"
              }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500">⏳ Đang tải...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">Mã đơn</th>
                <th className="p-4 text-left">Khách hàng</th>
                <th className="p-4 text-center">Tổng tiền</th>
                <th className="p-4 text-center">Trạng thái</th>
                <th className="p-4 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {filteredOrders.map((o) => (
                <tr key={o._id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-mono text-gray-600">
                    #{o._id.slice(-6).toUpperCase()}
                  </td>

                  <td className="p-4 font-medium">
                    {o.idUser?.firstName} {o.idUser?.lastName}
                  </td>

                  <td className="p-4 text-center font-semibold text-orange-600">
                    {o.TotalPrice.toLocaleString()}₫
                  </td>

                  <td className="p-4 text-center">{badge(o.status)}</td>

                  <td className="p-4 text-center">
                    <Link
                      href={`/admin/orders/${o._id}`}
                      className="inline-flex px-4 py-1.5 rounded-full border text-xs hover:bg-black hover:text-white transition"
                    >
                      Chi tiết
                    </Link>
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
