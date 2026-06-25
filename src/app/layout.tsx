import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atria Placement App",
  description: "Placement application for Atria Institute of Technology",
};

import { GlobalAlert } from "@/components/providers/GlobalAlert";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground">
        <GlobalAlert>
          {children}
        </GlobalAlert>
      </body>
    </html>
  );
}
