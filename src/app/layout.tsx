import type { Metadata } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans, Roboto } from "next/font/google";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { CustomCursor } from "@/components/CustomCursor";
import { RotatingScrollBadge } from "@/components/RotatingScrollBadge";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nayak's Sujay — Experience the Divine Comfort | Murdeshwar",
  description:
    "Nayak's Sujay, Nayak Plaza, Murudeshwar Temple Highway, Murdeshwar, Karnataka 581350. Coastal comfort by the Arabian Sea. Call +91 91647 67677.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} ${roboto.variable} antialiased`}
    >
      <body className="bg-[#FFFFFF] text-[#0E0E0E] font-sans overflow-x-clip selection:bg-[#E3593C] selection:text-[#FFFFFF]">
        <SmoothScrollProvider>
          <CustomCursor />
          {children}
          <RotatingScrollBadge />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
