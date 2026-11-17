import type { NextConfig } from "next";

process.env.NEXT_PUBLIC_BUILD_TIME ??= new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 16);
const buildTime = process.env.NEXT_PUBLIC_BUILD_TIME;

// 서버 없이 정적 파일만 배포한다 (백엔드·API 없음).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // 설정 화면에 보여 줄 빌드 시각 (폰에 새 버전이 적용됐는지 확인용, 한국 시간)
  // 빌드 작업자마다 이 파일을 다시 읽으므로, 처음 한 번 정한 값을 환경 변수로 물려줘야 화면(HTML)과 앱 코드의 시각이 같다.
  env: { NEXT_PUBLIC_BUILD_TIME: buildTime },
};

export default nextConfig;
