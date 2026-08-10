import { Toaster } from "@/components/ui/sonner";
import "./globals.css";
import { ThemeProvider } from "next-themes";

import { Lexend } from 'next/font/google'

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['300', '700'],
})

export const metadata = {
  title: "PricePulse",
  description: "Real-time Price Tracker for Online Products",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={lexend.className}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster position="top-right" richColors />
        </ThemeProvider>
      </body>
    </html>
  );
}
