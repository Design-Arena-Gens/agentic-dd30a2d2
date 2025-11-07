import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily Rhythm AI",
  description:
    "An adaptive planner that uses gentle intelligence to help you craft your ideal day.",
  icons: [
    {
      rel: "icon",
      url: "/favicon.ico"
    }
  ]
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
