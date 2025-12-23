/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";

/* =========================
   TYPES
========================= */
type Msg =
  | { from: "user"; text: string }
  | { from: "bot"; text: string }
  | { from: "bot"; products: any[] };

/* =========================
   HELPERS
========================= */
function formatPrice(value: any) {
  const num = Number(value);
  if (isNaN(num)) return "Liên hệ";
  return num.toLocaleString("vi-VN") + "đ";
}

/* =========================
   COMPONENT
========================= */
export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const boxRef = useRef<HTMLDivElement>(null);

  /* =========================
     Typing effect
  ========================= */
  function typeBotText(text: string) {
    let i = 0;
    setMessages((m) => [...m, { from: "bot", text: "" }]);

    const timer = setInterval(() => {
      setMessages((prev) => {
        const clone = [...prev];
        const last = clone[clone.length - 1];
        if ("text" in last) {
          last.text = text.slice(0, i + 1);
        }
        return clone;
      });
      i++;
      if (i >= text.length) clearInterval(timer);
    }, 18);
  }

  /* =========================
     Auto scroll
  ========================= */
  useEffect(() => {
    boxRef.current?.scrollTo({
      top: boxRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages]);

  /* =========================
     Initial greeting
  ========================= */
  useEffect(() => {
    typeBotText(
      "Xin chào 👋 Mình là trợ lý MagicWatches.\n\n" +
        "Hiện tại mình có thể giúp bạn *tìm kiếm đồng hồ* ⌚\n\n" +
        "Ví dụ:\n" +
        "- đồng hồ nam\n" +
        "- đồng hồ nữ\n" +
        "- đồng hồ điện tử\n" +
        "- đồng hồ cơ\n\n" +
        "👉 Bạn đang quan tâm loại nào?"
    );
  }, []);

  /* =========================
     Send message
  ========================= */
  async function send() {
    if (!input.trim()) return;

    const text = input;
    setInput("");
    setMessages((m) => [...m, { from: "user", text }]);

    try {
      const res = await fetch(
        "http://localhost:5005/webhooks/rest/webhook",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sender: "magicwatch-user",
            message: text,
          }),
        }
      );

      const data = await res.json();

      for (const m of data) {
        // Text message
        if (m.text) {
          typeBotText(m.text);
        }

        // Product result (CUSTOM PAYLOAD)
        if (m.custom?.type === "WATCH_SEARCH_RESULT") {
          setMessages((prev) => [
            ...prev,
            {
              from: "bot",
              products: m.custom.data || [],
            },
          ]);
        }
      }
    } catch {
      typeBotText("⚠️ Hiện tại mình không kết nối được hệ thống.");
    }
  }

  /* =========================
     UI
  ========================= */
  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="fixed bottom-6 right-6 z-[9999]
        w-14 h-14 rounded-full bg-black text-white
        shadow-lg hover:scale-105 transition"
      >
        💬
      </button>

      {/* Chat box */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-[9999]
          w-[380px] h-[560px]
          bg-white rounded-2xl shadow-xl
          flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 font-semibold border-b">
            🤖 MagicWatches Assistant
          </div>

          {/* Messages */}
          <div
            ref={boxRef}
            className="flex-1 p-3 space-y-3 overflow-y-auto text-sm"
          >
            {messages.map((m, i) => {
              // Product cards
              if ("products" in m) {
                return (
                  <div key={i} className="grid grid-cols-2 gap-2">
                    {m.products.map((p: any) => (
                      <a
                        key={p.id}
                        href={`/products/${p.id}`}
                        className="border rounded-xl p-2 hover:shadow transition"
                      >
                        <img
                          src={p.images?.main || "/img/placeholder.webp"}
                          alt={p.TenDH}
                          className="w-full h-24 object-cover rounded-md"
                        />

                        <div className="mt-1 font-semibold text-xs line-clamp-2">
                          {p.TenDH}
                        </div>

                        <div className="text-orange-600 font-bold text-sm">
                          {formatPrice(p.Gia ?? p.price)}
                        </div>

                        <div className="text-[11px] text-gray-500">
                          {p.ThuongHieu || p.brand}
                        </div>
                      </a>
                    ))}
                  </div>
                );
              }

              // Text bubble
              return (
                <div
                  key={i}
                  className={`flex ${
                    m.from === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`px-3 py-2 rounded-xl max-w-[85%] whitespace-pre-line
                    ${
                      m.from === "user"
                        ? "bg-black text-white"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Input */}
          <div className="flex border-t">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              placeholder="Nhập tin nhắn..."
              className="flex-1 px-3 py-2 outline-none text-sm"
            />
            <button
              onClick={send}
              className="px-4 font-bold text-black"
            >
              ➤
            </button>
          </div>
        </div>
      )}
    </>
  );
}
