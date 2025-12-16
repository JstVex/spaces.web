import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Spaces - Draw, Create, Connect",
  description: "A unique messaging platform with hand-drawn characters and pixel spaces",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-black text-white min-h-screen font-sans">
        {children}
      </body>
    </html>
  );
}
