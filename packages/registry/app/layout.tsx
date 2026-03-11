import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "dotcn - Component Registry",
  description: "Browse and install UI components from self-hosted GitLab",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
