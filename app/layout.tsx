import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { MotionConfig } from "@/components/MotionConfig";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Toaster } from "@/components/Toaster";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Concert Cost Tracker",
  description: "Track concert costs, fun ratings, and value per dollar.",
};

const themeInitScript = `
(function() {
  try {
    var key = 'concert-cost-theme';
    var themes = ['light','dark','cupcake','forest','synthwave','retro'];
    var stored = localStorage.getItem(key);
    if (stored && themes.indexOf(stored) !== -1) {
      document.documentElement.setAttribute('data-theme', stored);
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body
        className={`${inter.variable} ${outfit.variable} min-h-screen antialiased font-sans`}
      >
        <ThemeProvider>
          <MotionConfig>{children}</MotionConfig>
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
