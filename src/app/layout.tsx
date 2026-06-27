import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import React from "react";

export const metadata: Metadata = {
  title: "RAG Sandbox: Learn Retrieval-Augmented Generation",
  description: "An educational sandbox application to inspect, tweak, and understand the inner workings of Retrieval-Augmented Generation (RAG) models step-by-step.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
