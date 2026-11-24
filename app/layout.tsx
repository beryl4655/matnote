import type { Metadata, Viewport } from "next";
import { AppInit } from "@/components/AppInit";
import { TopNav } from "@/components/TopNav";
import { BottomTabs } from "@/components/BottomTabs";
import { ScrollRestorer } from "@/components/ScrollRestorer";
import { OfflineNotice } from "@/components/OfflineNotice";
import { StorageNotice } from "@/components/StorageNotice";
import { Splash } from "@/components/Splash";
import { Toast } from "@/components/Toast";
import { LIGHT_BG, THEME_BOOT_SCRIPT } from "@/lib/theme";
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

const SITE_URL = "https://matnote.pages.dev";
const APP_DESCRIPTION = "주짓수 기술·대회·내 기록을 한곳에, 잊지 않게 다시 보는 노트";
// 카카오톡·문자 등으로 주소를 보냈을 때 보이는 미리보기 카드 (그림: public/og-image.png, 1200×630)
const SHARE_PREVIEW = {
  title: "매트노트 · 주짓수 수련 노트",
  description: "배운 기술을 잊지 않게. 기술 교본·국내 대회 일정·내 수련 기록을 한곳에. 무료, 회원가입 없음.",
  images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "매트노트 — 배운 기술을 잊지 않게, 다시 보는 노트" }],
};

// 아이폰 시작 이미지: 홈 화면 앱을 열 때 아이폰이 하얀 화면 대신 바로 띄운다. 진입 화면(Splash)과 같은 그림이라 이어서 보인다.
// 기종(화면 크기·배율)마다 맞는 크기가 있어야 쓰인다. 그림은 진입 화면을 그대로 찍어 만든다 (public/startup/).
const STARTUP_SCREENS = [
  [320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [360, 780, 3], [414, 896, 2], [414, 896, 3],
  [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3],
] as const;
const startupImages = STARTUP_SCREENS.map(([w, h, ratio]) => ({
  url: `/startup/${w}x${h}@${ratio}.png`,
  media: `(device-width: ${w}px) and (device-height: ${h}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait)`,
}));

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "매트노트",
  description: APP_DESCRIPTION,
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "매트노트", startupImage: startupImages },
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  openGraph: { ...SHARE_PREVIEW, type: "website", siteName: "매트노트", locale: "ko_KR", url: SITE_URL },
  twitter: { card: "summary_large_image", ...SHARE_PREVIEW },
};

export const viewport: Viewport = {
  themeColor: LIGHT_BG,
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
      <body className="min-h-dvh pb-[calc(6rem+max(env(safe-area-inset-bottom),0.5rem))] antialiased">
        <Splash />
        <TopNav />
        <OfflineNotice />
        <StorageNotice />
        <main>{children}</main>
        <BottomTabs />
        <AppInit />
        <ScrollRestorer />
        <Toast />
      </body>
    </html>
  );
}
