import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daybreak Hack — Build through the night, ship at dawn",
  description:
    "Daybreak is a 12-hour overnight hackathon for 400 builders. Doors open at 18:00, demos at sunrise. (Concept page — fictional event.)",
  icons: {
    icon: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%2306051A'/%3E%3Cpath d='M6 22a10 10 0 0 1 20 0' fill='none' stroke='%23B9A8FF' stroke-width='2.5'/%3E%3Cpath d='M4 26h24' stroke='%234FD4FF' stroke-width='2.5'/%3E%3C/svg%3E",
  },
};

export const viewport: Viewport = { themeColor: "#06051A" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* Mark JS as available before first paint so reveal states don't flash. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
