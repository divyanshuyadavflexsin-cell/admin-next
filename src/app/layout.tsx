import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { QueryProvider } from "@/core/api";
import { ThemeProvider } from "@/core/theme/ThemeProvider";
import { ConfirmProvider } from "@/shared/confirm/ConfirmProvider";
import { AlertHost } from "@/shared/notify/AlertHost";
import { Toaster } from "@/shared/notify/Toaster";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
});

export const metadata: Metadata = {
  title: "Pantheia Admin",
  robots: { index: false, follow: false }, // admin panel: never indexed
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={poppins.variable} suppressHydrationWarning>
      <body>
        <ThemeProvider>
          <QueryProvider>
            <ConfirmProvider>{children}</ConfirmProvider>
          </QueryProvider>
          <Toaster />
          <AlertHost />
        </ThemeProvider>
      </body>
    </html>
  );
}
