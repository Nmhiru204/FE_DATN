"use client";

import { useEffect, useState } from "react";

type UserInfo = {
  firstName: string;
  lastName: string;
  email: string;
  role: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  const token =
    typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch("http://localhost:5000/api/users/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        setUser(data.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  // ================= LOADING =================
  if (loading)
    return (
      <div className="p-10 text-center text-lg animate-pulse">
        Đang tải thông tin...
      </div>
    );

  // ================= CHƯA ĐĂNG NHẬP =================
  if (!user)
    return (
      <div className="p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Bạn chưa đăng nhập</h2>
        <a
          href="/auth/login"
          className="px-5 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition"
        >
          Đăng nhập ngay
        </a>
      </div>
    );

  // ================= PROFILE UI =================
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-3xl mx-auto">
        {/* TITLE */}
        <h1 className="text-4xl font-extrabold text-gray-900 mb-8 text-center">
          Hồ sơ cá nhân
        </h1>

        {/* PROFILE CARD */}
        <div className="bg-white shadow-xl rounded-2xl p-8 border border-gray-200">
          {/* Avatar + Name */}
          <div className="flex flex-col items-center mb-6">
            <div className="h-24 w-24 rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold text-gray-600 shadow-inner">
              {user.firstName?.charAt(0).toUpperCase()}
            </div>

            <h2 className="text-2xl font-bold mt-4">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-gray-500 text-sm mt-1">{user.email}</p>
          </div>

          {/* INFO SECTION */}
          <div className="mt-8 space-y-4 text-gray-700">
            <div className="flex justify-between border-b pb-2">
              <span className="font-medium">Họ và tên</span>
              <span>
                {user.firstName} {user.lastName}
              </span>
            </div>

            <div className="flex justify-between border-b pb-2">
              <span className="font-medium">Email</span>
              <span>{user.email}</span>
            </div>

            <div className="flex justify-between border-b pb-2">
              <span className="font-medium">Vai trò</span>
              <span className="capitalize">{user.role}</span>
            </div>
          </div>

          {/* ⭐ Không còn hai nút chỉnh sửa & đăng xuất ⭐ */}
        </div>
      </div>
    </div>
  );
}
