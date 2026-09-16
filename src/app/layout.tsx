import type { Metadata } from "next";

import "./globals.css";
import { manrope } from "@/utils";
import { ClerkProvider } from "@clerk/nextjs";


export const metadata: Metadata = {
  title: "E-learning",
  description: "Nền tảng học trực tuyến",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning

      >
        <body className={`${manrope.className}  font-primary`} >
          {children}
        </body>
      </html>
    </ClerkProvider>

  );
}
