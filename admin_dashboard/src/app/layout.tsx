import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proyazan Media - Admin Portal",
  description: "CMS & Platform Administration Portal",
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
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
