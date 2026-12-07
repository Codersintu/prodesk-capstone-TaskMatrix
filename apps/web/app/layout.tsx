import type { Metadata } from "next";
import { Outfit, Geist } from "next/font/google";
import "./globals.css";
import { Provider } from "../components/Provider";
import Providers from "../components/TanstackQuery";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-outfit",
});


export const metadata: Metadata = {
  title: "TaskMatrix App"
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={outfit.className}>
        <Providers>
          <Provider>{children}</Provider>
          </Providers>
      </body>
    </html>
  );
}
