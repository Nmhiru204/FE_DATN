"use client";

import React, { useState } from "react";
import { Home, Phone, Mail, Clock } from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    title: "",
    message: "",
  });

  const [errors, setErrors] = useState({
    fullName: "",
    email: "",
    title: "",
    message: "",
  });

  const [status, setStatus] =
    useState<"idle" | "success" | "error" | "loading">("idle");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" }); // xóa lỗi khi đang nhập
  };

  /* ================= VALIDATE (ĐÃ SỬA) ================= */
  interface ErrorFields {
    fullName?: string;
    email?: string;
    title?: string;
    message?: string;
  }

  const validate = () => {
    const newErrors: ErrorFields = {};

    if (!form.fullName.trim()) newErrors.fullName = "Vui lòng nhập tên";

    if (!form.email.trim()) newErrors.email = "Vui lòng nhập email";
    else if (!/\S+@\S+\.\S+/.test(form.email))
      newErrors.email = "Email không hợp lệ";

    if (!form.title.trim()) newErrors.title = "Vui lòng nhập tiêu đề";

    if (!form.message.trim()) newErrors.message = "Vui lòng nhập tin nhắn";

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };
  /* ====================================================== */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return; // nếu còn lỗi thì không gửi

    setStatus("loading");

    try {
      await new Promise((resolve) => setTimeout(resolve, 1000)); // giả lập API

      setStatus("success");

      setForm({
        fullName: "",
        email: "",
        title: "",
        message: "",
      });
    } catch (error) {
      setStatus("error");
    }
  };

  return (
    <div style={{ padding: "40px 20px", maxWidth: 1300, margin: "0 auto" }}>
      <h1 style={{ marginBottom: 20, fontSize: 32, fontWeight: 600 }}>
        Liên hệ
      </h1>

      {/* THÔNG BÁO */}
      {status === "success" && (
        <div style={successBox}>
          Gửi liên hệ thành công! Chúng tôi sẽ phản hồi sớm nhất.
        </div>
      )}

      {status === "error" && (
        <div style={errorBox}>
          Gửi liên hệ thất bại. Vui lòng thử lại sau!
        </div>
      )}

      {status === "loading" && (
        <div style={loadingBox}>Đang gửi liên hệ...</div>
      )}

      {/* CARD THÔNG TIN */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 20,
          marginBottom: 40,
        }}
      >
        <div style={cardStyle}>
          <Home size={50} color="#000" />
          <h3>Địa chỉ cửa hàng:</h3>
          <p>Hẻm 113/11 Tân Chánh Hiệp, Quận 12, TP.HCM</p>
        </div>

        <div style={cardStyle}>
          <Phone size={50} color="#000" />
          <h3>Gọi cho chúng tôi:</h3>
          <p>0963204133</p>
        </div>

        <div style={cardStyle}>
          <Mail size={50} color="#000" />
          <h3>Email hỗ trợ:</h3>
          <p>support@timewatch.vn</p>
        </div>

        <div style={cardStyle}>
          <Clock size={50} color="#000" />
          <h3>Thời gian làm việc:</h3>
          <p>Thứ 2 – Thứ 7 (7:00 – 22:00)</p>
        </div>
      </div>

      {/* FORM + MAP */}
      <div style={{ display: "flex", gap: 40, flexWrap: "wrap" }}>
        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          style={{
            flex: 1,
            minWidth: 350,
            background: "white",
            padding: 25,
            borderRadius: 16,
            boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
          }}
        >
          <h2 style={{ marginBottom: 10 }}>Liên hệ</h2>
          <p style={{ marginBottom: 25, opacity: 0.7 }}>
            Chúng tôi luôn luôn sẵn sàng hỗ trợ bạn.
          </p>

          {/* FULL NAME */}
          <label>Tên</label>
          <input
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            style={{
              ...inputStyle,
              borderColor: errors.fullName ? "red" : "#ddd",
            }}
          />
          {errors.fullName && (
            <span style={errorText}>{errors.fullName}</span>
          )}

          {/* EMAIL */}
          <label>Email</label>
          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            style={{
              ...inputStyle,
              borderColor: errors.email ? "red" : "#ddd",
            }}
          />
          {errors.email && <span style={errorText}>{errors.email}</span>}

          {/* TITLE */}
          <label>Tiêu đề</label>
          <input
            name="title"
            value={form.title}
            onChange={handleChange}
            style={{
              ...inputStyle,
              borderColor: errors.title ? "red" : "#ddd",
            }}
          />
          {errors.title && <span style={errorText}>{errors.title}</span>}

          {/* MESSAGE */}
          <label>Tin nhắn</label>
          <textarea
            name="message"
            rows={4}
            value={form.message}
            onChange={handleChange}
            style={{
              ...inputStyle,
              height: 120,
              borderColor: errors.message ? "red" : "#ddd",
            }}
          />
          {errors.message && (
            <span style={errorText}>{errors.message}</span>
          )}

          <button
            type="submit"
            disabled={status === "loading"}
            style={{
              marginTop: 20,
              background: "#F5A96E",
              padding: "12px 20px",
              border: "none",
              borderRadius: 10,
              fontSize: 16,
              cursor: "pointer",
              opacity: status === "loading" ? 0.6 : 1,
            }}
          >
            {status === "loading" ? "Đang gửi..." : "Gửi tin nhắn"}
          </button>
        </form>

        {/* MAP */}
        <div style={{ flex: 1, minWidth: 350 }}>
          <iframe
            src="https://www.google.com/maps/embed?pb..."
            width="100%"
            height="450"
            style={{
              border: 0,
              borderRadius: 16,
              boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
            }}
            loading="lazy"
            allowFullScreen
          ></iframe>
        </div>
      </div>
    </div>
  );
}

/* STYLE */
const cardStyle: React.CSSProperties = {
  background: "white",
  padding: 25,
  borderRadius: 16,
  textAlign: "center",
  boxShadow: "0 4px 15px rgba(0,0,0,0.08)",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px",
  border: "1px solid #ddd",
  borderRadius: 10,
  marginBottom: 5,
};

const errorText: React.CSSProperties = {
  color: "red",
  fontSize: 13,
  marginBottom: 10,
  display: "block",
};

const successBox = {
  padding: "12px 20px",
  background: "#d4f8d4",
  border: "1px solid #15a515",
  color: "#0f6d0f",
  borderRadius: 10,
  marginBottom: 20,
};

const errorBox = {
  padding: "12px 20px",
  background: "#ffdada",
  border: "1px solid #ff4c4c",
  color: "#b80000",
  borderRadius: 10,
  marginBottom: 20,
};

const loadingBox = {
  padding: "12px 20px",
  background: "#fff8d1",
  border: "1px solid #e6c200",
  color: "#775f00",
  borderRadius: 10,
  marginBottom: 20,
};
