import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Flip 7 Counter",
  description: "A simple counter for Flip 7 card game",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
