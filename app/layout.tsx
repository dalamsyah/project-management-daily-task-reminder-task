import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Task",
  description: "Kelola tugas harian, pengingat, dan grup.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
