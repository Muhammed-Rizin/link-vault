import { Tooltip } from "radix-ui";
import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { RegisterServiceWorker } from "@/features/pwa/components/RegisterSW";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Link Vault",
  description: "Professional Link Vault dashboard",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    apple: "/icon.svg",
  },
};

import { ThemeProvider } from "@/shared/components/providers/ThemeProvider";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${geist.variable} ${geistMono.variable} antialiased`}>
        <ThemeProvider>
          <RegisterServiceWorker />
          <Tooltip.Provider delayDuration={380} skipDelayDuration={100}>
            {children}
          </Tooltip.Provider>
        </ThemeProvider>
      </body>
    </html>
  );
}
