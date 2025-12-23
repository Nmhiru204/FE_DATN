import React, { useState } from "react";

const Contact = () => {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    message: "",
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const res = await fetch("http://localhost:5000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    alert(data.message);
  };

  return (
    <div className="contact-container" style={{ padding: "60px 0" }}>
      <div className="contact-box" style={{ maxWidth: 700, margin: "0 auto" }}>
        <h2 style={{ fontSize: 32, marginBottom: 20 }}>Liên hệ với chúng tôi</h2>
        <p style={{ marginBottom: 30 }}>
          Hãy để lại thông tin, chúng tôi sẽ hỗ trợ bạn sớm nhất.
        </p>

        <form onSubmit={handleSubmit} className="contact-form">

          <div className="form-group">
            <label>Họ và tên</label>
            <input
              type="text"
              name="fullName"
              required
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              required
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Số điện thoại</label>
            <input
              type="text"
              name="phone"
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Địa chỉ</label>
            <input
              type="text"
              name="address"
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Nội dung</label>
            <textarea
              name="message"
              rows="4"
              required
              onChange={handleChange}
            ></textarea>
          </div>

          <button type="submit" className="btn-submit">
            Gửi liên hệ
          </button>

        </form>
      </div>
    </div>
  );
};

export default Contact;
