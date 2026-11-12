import type { NextConfig } from "next";

// 서버 없이 정적 파일만 배포한다 (백엔드·API 없음).
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
