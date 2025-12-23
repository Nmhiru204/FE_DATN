"use client";

import Container from "@/components/Container";
import Image from "next/image";
import { useCart } from "@/store/cart";
import { useState, useEffect } from "react";
import PaymentMethod from "./PaymentMethod";
import Cookies from "js-cookie";
import axios from "axios";

// =======================
// KHAI BÁO KIỂU DỮ LIỆU VOUCHER
// =======================
interface VoucherResponse {
  discountAmount: number;
  newTotal: number;
  message: string;
}

export default function CartPage() {

  // =============================
  // TẤT CẢ HOOK PHẢI ĐẶT TRÊN CÙNG
  // =============================

  const [mounted, setMounted] = useState(false);

  // Hook Zustand
  const items = useCart((s) => s.items);
  const inc = useCart((s) => s.inc);
  const dec = useCart((s) => s.dec);
  const remove = useCart((s) => s.remove);
  const totalPrice = useCart((s) => s.totalPrice);
  const totalQty = useCart((s) => s.totalQty);
  const clear = useCart((s) => s.clear);

  const [paymentmethod, setPaymentMethod] = useState<"cod" | "online">("cod");
  const [address, setAddress] = useState("");

  // Voucher
const [voucherCode, setVoucherCode] = useState("");
const [discount, setDiscount] = useState(0);
const [newTotal, setNewTotal] = useState(0);

// Hydration fix
useEffect(() => {
  setMounted(true);
}, []);

// Tính tổng tiền mới khi giỏ thay đổi
useEffect(() => {
  if (mounted) {
    setNewTotal(totalPrice() - discount);
  }
}, [items.length, discount, mounted]);

if (!mounted) return null;

const orderProducts = items.map(item => ({
  idProduct: item.id,
  name: item.name,
  price: item.price * item.qty,
  quantity: item.qty
}));

    // ========================
  // ÁP DỤNG MÃ VOUCHER
  // ========================
  const applyVoucher = async () => {
    if (!voucherCode.trim()) {
      alert("Vui lòng nhập mã giảm giá");
      return;
    }

    try {
      // 🔥 Log kiểm tra FE gửi lên
      console.log("📤 BODY gửi lên API:", {
        code: voucherCode,
        cartTotal: totalPrice(),
      });

      const res = await axios.post<VoucherResponse>(
        "http://localhost:5000/api/voucher/apply", // luôn gọi đúng backend
        {
          code: voucherCode,
          cartTotal: totalPrice(),
        }
      );

      // 🔥 Log kiểm tra backend trả về
      console.log("📥 BACKEND trả về:", res.data);

      // cập nhật FE
      setDiscount(res.data.discountAmount);
      setNewTotal(res.data.newTotal);

      alert("Áp dụng mã giảm giá thành công");
    } catch (err) {
      console.error("❌ Lỗi API apply voucher:", err);

      if (err instanceof Error && "response" in err) {
        const axiosErr = err as { response?: { data?: { message?: string } } };
        alert(axiosErr.response?.data?.message || "Mã giảm giá không hợp lệ");
      } else {
        alert("Lỗi không xác định");
      }
    }
  };

  // ========================
  // GỬI ĐƠN HÀNG
  // ========================
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (items.length === 0) {
      alert("Giỏ hàng trống. Vui lòng thêm sản phẩm trước khi đặt hàng.");
      return;
    }

    const res = await fetch("http://localhost:5000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authorization: `Bearer ${Cookies.get("token")}`,
      },
      body: JSON.stringify({
        products: orderProducts,
        TotalPrice: newTotal,
        paymentMethod: paymentmethod,
        address: address,
        status: paymentmethod === "cod" ? "pending" : "confirmed",
      }),
    });

    if (!res.ok) {
      alert("Tạo đơn hàng thất bại");
      return;
    }

    const order = await res.json();
    clear();

    if (paymentmethod === "cod") {
      window.location.href = "/";
      return;
    }

    if (paymentmethod === "online") {
      const stripeRes = await fetch(
        "http://localhost:5000/api/stripe/create-checkout-url",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: order.data._id,
            cart: order.data.products,
          }),
        }
      );

      const stripeData = await stripeRes.json();
      window.location.href = stripeData.url;
    }
  };

  return (
    <Container className="py-10">
      <div className="grid gap-8 lg:grid-cols-3">
        
        {/* Danh sách sản phẩm */}
        <div className="space-y-4 lg:col-span-2">
          {items.length === 0 ? (
            <div className="card p-8 text-center text-gray-500">
              Giỏ hàng trống. Hãy thêm vài sản phẩm nhé!
            </div>
          ) : (
            items.map((it) => (
              <div key={it.id} className="card flex items-center gap-4 p-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-gray-100">
                  <Image
                    src={it.image || "/img/placeholder.webp"}
                    alt={it.name}
                    fill
                    className="object-cover"
                  />
                </div>

                <div className="flex-1">
                  <div className="font-medium">{it.name}</div>
                  <div className="text-sm text-gray-500">
                    {it.brand && `${it.brand} • `}{it.category || ""}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    aria-label="Giảm số lượng"
                    className="h-8 w-8 rounded-full border border-gray-300 text-gray-700 hover:bg-black hover:text-white transition"
                    onClick={() => dec(it.id)}
                  >
                    −
                  </button>
                  <div className="w-10 text-center">{it.qty}</div>
                  <button
                    aria-label="Tăng số lượng"
                    className="h-8 w-8 rounded-full border border-gray-300 text-gray-700 hover:bg-black hover:text-white transition"
                    onClick={() => inc(it.id)}
                  >
                    +
                  </button>
                </div>

                <div className="w-28 text-right font-semibold">
                  {(it.price * it.qty).toLocaleString("vi-VN")}₫
                </div>

                <button
                  className="ml-2 rounded-md px-2 py-1 text-sm text-red-600 hover:bg-red-50 transition"
                  onClick={() => remove(it.id)}
                >
                  Xóa
                </button>
              </div>
            ))
          )}
        </div>

        {/* Tóm tắt đơn hàng */}
        <aside className="card h-fit p-5">
          <div className="mb-3 text-lg font-semibold">Tóm tắt đơn hàng</div>

          {/* Voucher */}
          <div className="mb-4">
            <input
              type="text"
              placeholder="Nhập mã giảm giá..."
              value={voucherCode}
              onChange={(e) => setVoucherCode(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 mb-2"
            />
            <button
              onClick={applyVoucher}
              className="w-full bg-gray-800 text-white py-2 rounded-lg hover:opacity-90 transition"
            >
              Áp dụng mã
            </button>

            {discount > 0 && (
              <div className="mt-2 text-sm text-green-600">
                Giảm: {discount.toLocaleString("vi-VN")}₫
              </div>
            )}
          </div>

          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Số lượng</span>
              <span>{totalQty()}</span>
            </div>

            <div className="flex justify-between">
              <span>Tạm tính</span>
              <span>{totalPrice().toLocaleString("vi-VN")}₫</span>
            </div>

            <div className="flex justify-between">
              <span>Giảm giá</span>
              <span className="text-green-600">
                -{discount.toLocaleString("vi-VN")}₫
              </span>
            </div>

            <div className="flex justify-between border-t pt-2 font-semibold">
              <span>Tổng</span>
              <span>{newTotal.toLocaleString("vi-VN")}₫</span>
            </div>
          </div>

          <PaymentMethod
            value={paymentmethod}
            address={address}
            onAddressChange={setAddress}
            onChange={setPaymentMethod}
          />

          <button
            onClick={handleSubmit}
            className="mt-4 w-full rounded-lg bg-black px-4 py-2 font-semibold text-white hover:opacity-90 transition"
          >
            Đặt hàng
          </button>

          {items.length > 0 && (
            <button
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 transition"
              onClick={clear}
            >
              Xóa giỏ hàng
            </button>
          )}
        </aside>
      </div>
    </Container>
  );
}
