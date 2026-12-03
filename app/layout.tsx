import type { Metadata } from "next";
import { Geist_Mono, Noto_Sans } from "next/font/google";
import "./globals.css";
import { cn } from "@/shared/lib/utils";
import Logo from "@/shared/components/logoSVG";
import { ThemeProvider } from "next-themes";

const notoSans = Noto_Sans({ subsets: ['latin'], variable: '--font-noto-sans' });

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
      className={cn("h-full", "antialiased", geistMono.variable, "font-sans", notoSans.variable)}
    >
      <body className="min-h-full flex flex-col lg:flex-row max-h-screen">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
