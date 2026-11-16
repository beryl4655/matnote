import type { Metadata, Viewport } from "next";
import { AppInit } from "@/components/AppInit";
import { TopNav } from "@/components/TopNav";
import { BottomTabs } from "@/components/BottomTabs";
import { ScrollRestorer } from "@/components/ScrollRestorer";
import { OfflineNotice } from "@/components/OfflineNotice";
import { Splash } from "@/components/Splash";
import { THEME_BOOT_SCRIPT } from "@/lib/theme";
import "./globals.css";

// 개인정보 미수집 원칙의 강제 장치: 같은 출처(self) 외의 모든 네트워크 요청을 브라우저가 차단한다.
// 개발 모드는 HMR이 eval·websocket을 쓰므로 운영 빌드에만 적용한다.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "form-action 'none'",
].join("; ");

export const metadata: Metadata = {
  title: "매트노트",
  description: "주짓수 기술·대회·내 기록을 한 곳에, 잊지 않게 다시 보는 노트",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "매트노트" },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  themeColor: "#171717",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_BOOT_SCRIPT }} />
        {process.env.NODE_ENV === "production" && (
          <meta httpEquiv="Content-Security-Policy" content={CONTENT_SECURITY_POLICY} />
        )}
      </head>
      <body className="min-h-dvh pb-[calc(5.5rem+env(safe-area-inset-bottom))] antialiased">
        <Splash />
        <TopNav />
        <OfflineNotice />
        <main>{children}</main>
        <BottomTabs />
        <AppInit />
        <ScrollRestorer />
      </body>
    </html>
  );
}
