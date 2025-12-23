import type { Metadata } from "next";
import "./globals.css";
import ClientLayout from "@/components/clientLayout";
import GoogleProvider from "@/components/GoogleProvider";

export const metadata: Metadata = {
  title: "MagicWatches",
  description: "Cửa hàng đồng hồ",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi">
      <body>
        <GoogleProvider>
          <ClientLayout>{children}</ClientLayout>
        </GoogleProvider>
      </body>
    </html>
  );
}
