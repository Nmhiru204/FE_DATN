"use client"; // 🚀 BẮT BUỘC: Client Component

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget"; // 🆕 chatbot
import { usePathname } from "next/navigation";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <>
      {/* ✅ Navbar: chỉ hiện ngoài admin */}
      {!isAdmin && <Navbar />}

      {/* Nội dung trang */}
      <main>{children}</main>

      {/* ✅ Footer: chỉ hiện ngoài admin */}
      {!isAdmin && <Footer />}

      {/* 🤖 Chatbot: chỉ hiện ngoài admin */}
      {!isAdmin && <ChatWidget />}
    </>
  );
}
