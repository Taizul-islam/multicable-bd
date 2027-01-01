import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Proyazan Media | Your TV, On Any Device, Anytime, Anywhere",
  description: "Stream Proyazan Media on any screen – Smart TVs, Android boxes, iPhones, tablets and more. Affordable entertainment at your fingertips.",
  icons: {
    icon: "/images/logo.jpeg",
    shortcut: "/images/logo.jpeg",
    apple: "/images/logo.jpeg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className="h-full antialiased scroll-smooth notranslate"
      data-scroll-behavior="smooth"
      translate="no"
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col font-sans bg-white text-slate-900" suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
