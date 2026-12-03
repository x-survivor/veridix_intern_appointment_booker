import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cn } from "@/shared/lib/utils";
import Logo from "@/shared/components/logoSVG";
import { ThemeProvider } from "next-themes";

const playfairDisplayHeading = Playfair_Display({ subsets: ['latin'], variable: '--font-heading' });

const notoSans = Noto_Sans({ subsets: ['latin'], variable: '--font-sans' });

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Clinio | Your Personal Healthcare Center",
  description: "Doctor's Appointment platform",
  icons: {
    icon: [
      {
        media: '(prefers-color-scheme: light)',
        url: '/clinio-logo.svg',
        href: '/clinio-logo.svg',
      },
      {
        media: '(prefers-color-scheme: dark)',
        url: '/clinio-logo.svg',
        href: '/clinio-logo.svg',
      }
    ]
  }
};
export default function RootLayout({ children }: LayoutProps<"/">) {

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", notoSans.variable, playfairDisplayHeading.variable)}
    >
      <body className="min-h-full flex flex-col lg:flex-row max-h-screen">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
