import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "./report.css";
import "./story.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin", "cyrillic"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://novaskill-report-tau.vercel.app"),
  openGraph: {
    title: "Свой отдел продаж · NovaSkill",
    description: "Как перейти от подрядчика к своей команде. Интерактивный расчёт смены и план пилота.",
    type: "website",
    locale: "ru_RU",
    images: [{ url: "/report-motion.jpg", width: 1200, height: 630, alt: "NovaSkill. Свой отдел продаж" }],
  },
  twitter: { card: "summary_large_image", images: ["/report-motion.jpg"] },
  title: "NovaSkill: переходить ли к своей команде продаж",
  description:
    "Интерактивный отчёт для коммерческого директора: поток заявок, скорость ответа, воронка и расчёт штата.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html suppressHydrationWarning lang="ru" className={inter.variable}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('nova-theme')==='dark')document.documentElement.dataset.theme='dark'}catch{}",
          }}
        />
      </head>
      <body className="font-sans antialiased">
        <a className="skip" href="#growth-section">
          К данным отчёта
        </a>
        {children}
      </body>
    </html>
  );
}
