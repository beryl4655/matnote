import type { NextConfig } from "next";

// 서버 없이 정적 파일만 배포한다 (백엔드·API 없음).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // 설정 화면에 보여 줄 빌드 시각 (폰에 새 버전이 적용됐는지 확인용, 한국 시간)
  env: {
    NEXT_PUBLIC_BUILD_TIME: new Date().toLocaleString("sv-SE", { timeZone: "Asia/Seoul" }).slice(0, 16),
  },
};

export default nextConfig;
