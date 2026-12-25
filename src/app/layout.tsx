import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Agent Town",
  description: "A fictional virtual society for AI agents."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
