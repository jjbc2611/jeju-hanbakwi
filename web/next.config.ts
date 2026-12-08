import type { NextConfig } from "next";

// 교재용으로 설정을 최소로 유지합니다.
const nextConfig: NextConfig = {
  // 개발 서버(npm run dev)를 안드로이드 에뮬레이터의 웹뷰(주소 10.0.2.2)에서도 열 수 있게 허용합니다.
  // 앱이 3D 지도 화면(/embed/map3d)을 웹뷰로 띄울 때 필요합니다. 배포한 웹에는 영향이 없습니다.
  allowedDevOrigins: ["10.0.2.2"],
  // 사이트의 첫 화면(/)은 도감 홈입니다. 주소창은 / 그대로 두고 /dogam 화면을 보여 줍니다.
  // beforeFiles: app/page.tsx(예전 제주 한 바퀴 홈)보다 먼저 적용되게 합니다.
  async rewrites() {
    return { beforeFiles: [{ source: "/", destination: "/dogam" }], afterFiles: [], fallback: [] };
  },
  // 제주 술 · 특산품 도감은 따로 서는 홈페이지(/dogam)로 옮겼습니다. 예전 주소로 와도 새 주소로 보냅니다.
  // (기업 주제 목록의 "탐라아라길" 카드도 /topics/local 로 이어져 여기서 /dogam 으로 넘어갑니다)
  // /topics/local/brand 는 처음 나눠 준 소개 주소라, 이 주소로 온 사람이 도감 홈부터 보도록 /dogam 으로 보냅니다.
  // 보안 헤더: 다른 사이트가 우리 화면을 iframe 으로 덮어씌우는 것(클릭재킹) · 파일 종류 속이기 · 주소 새어 나가기를 막습니다.
  // /embed/* 는 앱(Flutter 웹)이 iframe 으로 끼워 넣는 화면이라 틀 막기에서 뺍니다.
  async headers() {
    const common = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    ];
    return [
      { source: "/:path*", headers: common },
      { source: "/((?!embed).*)", headers: [{ key: "X-Frame-Options", value: "DENY" }] },
    ];
  },
  async redirects() {
    return [
      { source: "/topics/local", destination: "/dogam", permanent: false },
      { source: "/topics/local/brand", destination: "/dogam", permanent: false },
      { source: "/topics/local/:page(season|drinks|breweries)", destination: "/dogam/:page", permanent: false },
    ];
  },
  // Tailwind CSS v4 를 Turbopack 에서 처리하는 설정 (create-next-app 이 만들어 준 그대로)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
