"use client";

import { useEffect, useState } from "react";

type Voucher = {
  _id?: string;
  code: string;
  discountType: "fixed" | "percent";
  discountValue: number;
  minOrderValue?: number;
  startDate?: string;
  endDate?: string;
  usageLimit?: number;
  usedCount?: number;
  status?: boolean;
};

export default function AdminVoucherPage() {
  const [vouchers, setVouchers] = useState<Voucher[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Voucher | null>(null);
  const [form, setForm] = useState<Voucher>({
    code: "",
    discountType: "fixed",
    discountValue: 0,
    minOrderValue: 0,
    startDate: new Date().toISOString().slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    usageLimit: 100,
    status: true,
  });

  const API = "http://localhost:5000/api/admin/voucher";

  const token = (() => {
    const c = document.cookie.split("; ").reduce((a: any, cur) => {
      const [k, ...v] = cur.split("=");
      a[k] = decodeURIComponent(v.join("="));
      return a;
    }, {});
    return c.token;
  })();

  async function fetchVouchers() {
    setLoading(true);
    try {
      const res = await fetch(API, { headers: { Authorization: token ? `Bearer ${token}` : "" }});
      const data = await res.json();
      if (data.success) setVouchers(data.data);
    } catch (err) {
      console.error(err);
    } finally { setLoading(false); }
  }

  useEffect(() => { fetchVouchers(); }, []);

  async function handleSubmit(e: any) {
    e.preventDefault();
    try {
      const url = editing ? `${API}/${editing._id}` : API;
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: token ? `Bearer ${token}` : "" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        fetchVouchers();
        setEditing(null);
        setForm({
          code: "",
          discountType: "fixed",
          discountValue: 0,
          minOrderValue: 0,
          startDate: new Date().toISOString().slice(0, 10),
          endDate: new Date().toISOString().slice(0, 10),
          usageLimit: 100,
          status: true,
        });
      } else alert(data.message || "Error");
    } catch (err) { console.error(err); alert("Error"); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Xóa voucher này?")) return;
    try {
      const res = await fetch(`${API}/${id}`, { method: "DELETE", headers: { Authorization: token ? `Bearer ${token}` : "" }});
      const data = await res.json();
      if (data.success) fetchVouchers();
      else alert(data.message || "Lỗi");
    } catch (err) { console.error(err); }
  }

  async function toggleStatus(id: string) {
    try {
      const res = await fetch(`${API}/${id}/toggle`, { method: "PATCH", headers: { Authorization: token ? `Bearer ${token}` : "" }});
      const data = await res.json();
      if (data.success) fetchVouchers();
    } catch (err) { console.error(err); }
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-4">Quản lý Voucher</h1>

      <div className="mb-6 bg-white p-4 rounded shadow">
        <form onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
          <input value={form.code} onChange={(e)=>setForm({...form, code:e.target.value})} placeholder="Code" className="p-2 border rounded" />
          <select value={form.discountType} onChange={(e)=>setForm({...form, discountType: e.target.value as any})} className="p-2 border rounded">
            <option value="fixed">Fixed (số tiền)</option>
            <option value="percent">Percent (%)</option>
          </select>
          <input type="number" value={form.discountValue} onChange={(e)=>setForm({...form, discountValue: Number(e.target.value)})} className="p-2 border rounded" placeholder="discountValue" />
          <input type="number" value={form.minOrderValue} onChange={(e)=>setForm({...form, minOrderValue: Number(e.target.value)})} className="p-2 border rounded" placeholder="minOrderValue" />
          <input type="date" value={form.startDate?.slice(0,10)} onChange={(e)=>setForm({...form, startDate: e.target.value})} className="p-2 border rounded" />
          <input type="date" value={form.endDate?.slice(0,10)} onChange={(e)=>setForm({...form, endDate: e.target.value})} className="p-2 border rounded" />
          <input type="number" value={form.usageLimit} onChange={(e)=>setForm({...form, usageLimit: Number(e.target.value)})} className="p-2 border rounded" placeholder="usageLimit" />
          <div className="flex items-center gap-2">
            <label>Active</label>
            <input type="checkbox" checked={form.status} onChange={(e)=>setForm({...form, status: e.target.checked})} />
          </div>

          <div className="col-span-2 flex gap-2">
            <button className="px-4 py-2 bg-blue-600 text-white rounded">{editing ? "Cập nhật" : "Tạo mới"}</button>
            {editing && <button type="button" onClick={()=>{ setEditing(null); fetchVouchers(); }} className="px-4 py-2 bg-gray-300 rounded">Hủy</button>}
          </div>
        </form>
      </div>

      <div className="bg-white rounded shadow overflow-auto">
        {loading ? <div className="p-4">Loading...</div> : (
          <table className="w-full text-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-2 border">Code</th>
                <th className="p-2 border">Type</th>
                <th className="p-2 border">Value</th>
                <th className="p-2 border">MinOrder</th>
                <th className="p-2 border">Active</th>
                <th className="p-2 border">Actions</th>
              </tr>
            </thead>
            <tbody>
              {vouchers.map(v => (
                <tr key={v._id}>
                  <td className="p-2 border">{v.code}</td>
                  <td className="p-2 border">{v.discountType}</td>
                  <td className="p-2 border">{v.discountValue}{v.discountType === "percent" ? "%" : "₫"}</td>
                  <td className="p-2 border">{v.minOrderValue?.toLocaleString?.("vi-VN") ?? v.minOrderValue}</td>
                  <td className="p-2 border">
                    <button onClick={()=>toggleStatus(v._id!)} className={`px-2 py-1 rounded ${v.status ? "bg-green-500 text-white" : "bg-gray-300"}`}>
                      {v.status ? "Active" : "Disabled"}
                    </button>
                  </td>
                  <td className="p-2 border">
                    <button onClick={() => { setEditing(v); setForm({...v}); }} className="px-3 py-1 bg-yellow-500 text-white rounded mr-2">Sửa</button>
                    <button onClick={() => handleDelete(v._id!)} className="px-3 py-1 bg-red-600 text-white rounded">Xóa</button>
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
