import type { Metadata } from "next";

import "./globals.css";
import { manrope } from "@/utils";
import { ClerkProvider } from "@clerk/nextjs";
import { Geist } from "next/font/google";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

export const metadata: Metadata = {
  title: "E-learning",
  description: "Nền tảng học trực tuyến",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning className={cn("font-sans", geist.variable)}

      >
        <body className={`${manrope.className}  font-primary`} >
          {children}
        </body>
      </html>
    </ClerkProvider>

  );
}
