
import "./globals.css";
import { Suspense } from "react";

import Providers from "./providers";
import Navbar from "@/components/layout/Navbar";

export const metadata = {
  title: "AI ChatBot Platform",
  description: "Your personal AI workspace powered by Gemini.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Providers>
          <Suspense fallback={null}>
            <Navbar />
          </Suspense>

          {children}
        </Providers>
      </body>
    </html>
  );
}
