// 진입 화면 로고(components/SplashMark.tsx)를 다시 만든다. 글자·크기를 바꿀 때만 손으로 돌린다.
// 준비: 빈 폴더에서 npm i opentype.js pretendard 후, 그 폴더에서 node <이 파일> (글꼴 경로는 그 폴더 기준).
// 다 만든 뒤 startup-shots.mjs로 아이폰 시작 이미지도 다시 찍는다.
import fs from "fs";
import opentype from "opentype.js";
const dir = "node_modules/pretendard/dist/public/static/";
const bold = opentype.parse(fs.readFileSync(dir + "Pretendard-Bold.otf"));
const regular = opentype.parse(fs.readFileSync(dir + "Pretendard-Regular.otf"));

const BELT_W = 176, BELT_H = (176 * 48) / 320; // w-44, 원래 viewBox 320x48
const TITLE = { text: "매트노트", font: bold, size: 36, line: 40, gapAbove: 32, tracking: -0.025 };
const SUB = { text: "기술·대회·기록을 한곳에", font: regular, size: 16, line: 24, gapAbove: 12, tracking: 0 };

function measure(t) {
  return t.font.getAdvanceWidth(t.text, t.size, { letterSpacing: t.tracking });
}
const W = Math.ceil(Math.max(BELT_W, measure(TITLE), measure(SUB)) + 2);
// 줄 상자 안에서 글자를 세로 가운데에 둔다 (브라우저와 같은 방식: (줄높이 - (ascent+descent))/2 + ascent).
function baseline(t, top) {
  const u = t.font.unitsPerEm, asc = (t.font.ascender / u) * t.size, desc = (-t.font.descender / u) * t.size;
  return top + (t.line - (asc + desc)) / 2 + asc;
}
const titleTop = BELT_H + TITLE.gapAbove;
const subTop = titleTop + TITLE.line + SUB.gapAbove;
const H = subTop + SUB.line;
const path = (t, top) => {
  const x = (W - measure(t)) / 2;
  return t.font.getPath(t.text, x, baseline(t, top), t.size, { letterSpacing: t.tracking }).toPathData(2);
};
const bx = (W - BELT_W) / 2;
const r = (n) => Math.round(n * 100) / 100;
const out = `// 자동 생성: Pretendard(OFL) 글꼴로 글자를 윤곽선 경로로 바꿔 만든 진입 화면 로고 (손으로 고치지 않는다, scripts/splash/gen-mark.mjs).
// 글꼴에 의존하지 않아 아이폰 시작 이미지(public/startup/)와 앱 진입 화면이 픽셀까지 같다. 글자를 바꾸면 시작 이미지도 다시 만든다.

export function SplashMark() {
  return (
    <svg viewBox="0 0 ${W} ${r(H)}" width={${W}} height={${r(H)}} role="presentation" aria-hidden>
      <rect x="${r(bx)}" width="${BELT_W}" height="${r(BELT_H)}" rx="${r((6 * BELT_W) / 320)}" className="fill-foreground" />
      <rect x="${r(bx + (204 * BELT_W) / 320)}" y="-1" width="${r((56 * BELT_W) / 320)}" height="${r(BELT_H + 2)}" className="fill-background" />
      <path className="fill-foreground" d="${path(TITLE, titleTop)}" />
      <path className="fill-muted-foreground" d="${path(SUB, subTop)}" />
    </svg>
  );
}
`;
fs.writeFileSync("C:/Users/L-20260008/Desktop/matnote/components/SplashMark.tsx", out);
console.log("W", W, "H", r(H), "bytes", out.length);
