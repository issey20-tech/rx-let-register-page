import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "IslandCare — Care that crosses the water",
  description:
    "Medicine delivery, home lab tests, caregivers and clinic services on one platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
