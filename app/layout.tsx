import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import "./globals.css";
import Navbar from "@/components/Navbar";
import StorefrontShell from "@/components/StorefrontShell";
import { FavoritesSync } from "@/components/FavouritesSync";
import { ProfileSync } from '@/components/ProfileSync';
import { CartSync } from '@/components/CartSync';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Storefront",
  description: "Your one stop for everything you will ever need",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
          <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <FavoritesSync />
        <ProfileSync />
        <CartSync />
        <StorefrontShell navbar={<Navbar />}>{children}</StorefrontShell>
      </body>
    </html>
    </ClerkProvider>
  );
}