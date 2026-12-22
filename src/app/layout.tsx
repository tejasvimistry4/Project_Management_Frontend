
import type { Metadata } from "next";
import ToastProvider from "@/providers/toast-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ProjectFlow",
    template: "%s | ProjectFlow",
  },
  description:
    "A modern project management application for teams and organizations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}
