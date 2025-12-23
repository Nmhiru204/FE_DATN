/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useRouter, useParams, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import Link from "next/link";

export default function UserDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const params = useSearchParams();
  const token = Cookies.get("token");

  // ✅ LẤY DATA TỪ QUERY (KHÔNG FETCH API)
  const user = {
    _id: id,
    firstName: params.get("firstName"),
    lastName: params.get("lastName"),
    email: params.get("email"),
    role: params.get("role"),
  };

  if (!user.email) {
    return (
      <div className="p-8 text-red-500">
        ❌ Không có dữ liệu người dùng
      </div>
    );
  }

  const updateRole = async (role: string) => {
    try {
      const res = await fetch(`http://localhost:5000/api/users/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ role }),
      });

      const json = await res.json();
      if (json.success) {
        alert("✔ Cập nhật quyền thành công!");
        router.push("/admin/users");
      }
    } catch (err) {
      console.error("❌ Update role error:", err);
    }
  };

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      <div className="max-w-xl bg-white p-8 rounded-2xl shadow-sm">
        <Link href="/admin/users" className="text-sm text-gray-500">
          ← Quay lại
        </Link>

        <h1 className="text-2xl font-bold mt-4 mb-6">
          Thông tin người dùng
        </h1>

        <div className="space-y-4 text-sm">
          <div>
            <p className="text-gray-500">Họ tên</p>
            <p className="font-medium">
              {user.firstName} {user.lastName}
            </p>
          </div>

          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-medium">{user.email}</p>
          </div>

          <div>
            <p className="text-gray-500 mb-1">Quyền</p>
            <select
              defaultValue={user.role ?? "user"}
              onChange={(e) => updateRole(e.target.value)}
              className="w-full border rounded-xl px-4 py-2"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
