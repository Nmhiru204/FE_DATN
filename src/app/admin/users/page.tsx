/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

export default function UsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const router = useRouter();
  const token = Cookies.get("token");

  useEffect(() => {
    if (!token) router.push("/auth");
  }, [token]);

  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) setUsers(json.data);
    } catch (err) {
      console.error("❌ Lỗi load users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Người dùng</h1>
        <p className="text-gray-500 text-sm mt-1">
          Quản lý tài khoản trong hệ thống
        </p>
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        {loading ? (
          <p className="p-6 text-gray-500">⏳ Đang tải...</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100 text-gray-600">
              <tr>
                <th className="p-4 text-left">Họ tên</th>
                <th className="p-4 text-left">Email</th>
                <th className="p-4 text-center">Quyền</th>
                <th className="p-4 text-center">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {users.map((u) => (
                <tr key={u._id} className="border-t hover:bg-gray-50">
                  <td className="p-4 font-medium">
                    {u.firstName} {u.lastName}
                  </td>

                  <td className="p-4">{u.email}</td>

                  <td className="p-4 text-center">
                    <span
                      className={`inline-flex min-w-[90px] justify-center px-3 py-1 rounded-full text-xs font-semibold
                        ${
                          u.role === "admin"
                            ? "bg-purple-100 text-purple-700"
                            : u.role === "blocked"
                            ? "bg-red-100 text-red-700"
                            : "bg-emerald-100 text-emerald-700"
                        }`}
                    >
                      {u.role}
                    </span>
                  </td>

                  {/* ✅ TRUYỀN DATA QUA QUERY → KHÔNG 404 */}
                  <td className="p-4 text-center">
                    <Link
                      href={{
                        pathname: `/admin/users/${u._id}`,
                        query: {
                          firstName: u.firstName,
                          lastName: u.lastName,
                          email: u.email,
                          role: u.role,
                        },
                      }}
                      className="px-4 py-1 rounded-full border text-xs hover:bg-black hover:text-white transition"
                    >
                      Xem / chỉnh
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
