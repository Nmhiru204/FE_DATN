"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Cookies from "js-cookie";

export default function GoogleSuccessPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    const token = searchParams.get("token");

    if (!token) {
      alert("Không nhận được token từ Google");
      router.push("/auth");
      return;
    }

    // 🔐 Lưu token giống trang login thường
    Cookies.set("token", token, { expires: 7, path: "/" });
    if (typeof window !== "undefined") {
      localStorage.setItem("token", token);
    }

    // (tuỳ chọn) gọi /api/users/me để lấy role/email nếu bạn cần
    // fetch("http://localhost:5000/api/users/me", {
    //   headers: { Authorization: `Bearer ${token}` },
    // })
    //   .then((res) => res.json())
    //   .then((data) => {
    //     if (data.success) {
    //       localStorage.setItem("role", data.data.role);
    //       localStorage.setItem("email", data.data.email);
    //       if (data.data.role === "admin") {
    //         router.push("/admin");
    //         return;
    //       }
    //     }
    //     router.push("/");
    //   })
    //   .catch(() => router.push("/"));

    // 👉 Nếu chưa cần phân quyền admin thì redirect thẳng:
    router.push("/");
  }, [searchParams, router]);

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <p className="text-lg font-medium mb-2">
          Đang xác thực Google, vui lòng chờ...
        </p>
        <p className="text-sm text-gray-500">
          Bạn sẽ được chuyển hướng trong giây lát.
        </p>
      </div>
    </div>
  );
}
