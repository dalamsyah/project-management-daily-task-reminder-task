import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Board",
  description: "Kanban board untuk manajemen proyek.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
