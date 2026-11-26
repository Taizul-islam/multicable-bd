import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Multicable BD - Independent Admin Dashboard",
  description: "CMS & Platform Administration Portal",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-[#f8fafc] text-slate-800" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
