import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini MH",
  description: "Mini Mental Health",
};

export const dynamic = 'force-dynamic';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}