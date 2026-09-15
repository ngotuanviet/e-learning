import type { Metadata } from "next";

import "./globals.css";
import { manrope } from "@/utils";
import Sidebar from "@/components/layout/Sidebar";


export const metadata: Metadata = {
  title: "E-learning",
  description: "Nền tảng học trực tuyến",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning

    >
      <body className={`${manrope.className}  font-primary`} >
        <div className="wrapper grid grid-cols-[300px_minmax(0,1fr)] ">
          <aside className="sidebar  ">
            <Sidebar />
          </aside>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
