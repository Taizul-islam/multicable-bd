import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Multicable BD | Your TV, On Any Device, Anytime, Anywhere",
  description: "Stream Multicable BD on any screen – Smart TVs, Android boxes, iPhones, tablets and more. Affordable entertainment at your fingertips.",
  icons: {
    icon: "/icon.svg",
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
