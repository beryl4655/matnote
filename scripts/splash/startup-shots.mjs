// 아이폰 시작 이미지(public/startup/)를 진입 화면 그대로 찍어 만든다. 진입 화면 모양을 바꾸면 다시 돌린다.
// 준비: npm run build 후 out 폴더를 127.0.0.1:4173 으로 띄우고(예: py -m http.server 4173 --bind 127.0.0.1 --directory out),
//       playwright가 깔린 곳에서 node <이 파일>. 기종 목록은 app/layout.tsx의 STARTUP_SCREENS와 같아야 한다.
import { chromium } from "playwright";
const B = "http://127.0.0.1:4173";
const OUT = "C:/Users/L-20260008/Desktop/matnote/public/startup";
const SCREENS = [[320, 568, 2], [375, 667, 2], [414, 736, 3], [375, 812, 3], [360, 780, 3], [414, 896, 2], [414, 896, 3], [390, 844, 3], [428, 926, 3], [393, 852, 3], [430, 932, 3], [402, 874, 3], [440, 956, 3], [420, 912, 3]];
const b = await chromium.launch({ headless: true });
for (const [w, h, dpr] of SCREENS) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: true });
  const p = await ctx.newPage();
  await p.goto(B + "/");
  await p.waitForSelector("#splash svg");
  await p.waitForTimeout(300);
  // 진입 화면만 찍는다 (홈이 아래에서 그려지는 중이어도 진입 화면이 덮고 있다)
  await p.locator("#splash").screenshot({ path: `${OUT}/${w}x${h}@${dpr}.png` });
  await ctx.close();
}
await b.close();
console.log("done", SCREENS.length);
