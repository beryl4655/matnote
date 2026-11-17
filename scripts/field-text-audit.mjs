// 사용법: playwright가 설치된 폴더에서 `node field-text-audit.mjs` (로컬 서버 127.0.0.1:4173에 out/ 을 띄운 뒤). 저장소에는 playwright를 넣지 않는다.
// 입력칸 글자 검사 (화면 넘침 검사가 못 보는 것):
//  1) 선택 칸(select)의 선택지 글자가 칸 안에 다 들어가는지 (네이티브 화살표 자리 20px 제외)
//  2) 한 줄 입력칸의 안내 문구(placeholder)가 칸보다 길어 잘리는지 (메모칸은 줄바꿈되므로 제외)
//  3) 글자 16px 미만 입력칸 — 아이폰은 이런 칸을 누르면 화면을 저절로 확대한다
import { webkit, devices } from "playwright";

const B = "http://127.0.0.1:4173";
const ROUTES = ["record/", "records/", "learn/", "learn/technique/?name=%EC%95%94%EB%B0%94", "competitions/", "settings/", "search/", "dojos/", "reminders/", "insights/"];
const ARROW_PX = 20;
const IOS_MIN_FONT_PX = 16;

const browser = await webkit.launch({ headless: true });
for (const width of [320, 375]) {
  const ctx = await browser.newContext({ ...devices["iPhone SE"], viewport: { width, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(B + "/record/");
  await page.waitForTimeout(6000); // 첫 실행 때 기본 기술을 기기 저장소에 넣는 시간
  for (const r of ROUTES) {
    await page.goto(B + "/" + r);
    await page.waitForTimeout(1500);
    if (r === "record/") await page.getByRole("button", { name: "+ 스파링 결과 추가" }).click();
    const issues = await page.evaluate(({ ARROW_PX, IOS_MIN_FONT_PX }) => {
      const out = [];
      const ctx2d = document.createElement("canvas").getContext("2d");
      const fields = [...document.querySelectorAll("input:not([type=hidden]):not([type=file]), select, textarea")].filter((el) => el.offsetParent);
      for (const el of fields) {
        const cs = getComputedStyle(el);
        const label = el.getAttribute("aria-label") || el.name || el.tagName;
        ctx2d.font = `${cs.fontSize} ${cs.fontFamily}`;
        const room = el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        if (parseFloat(cs.fontSize) < IOS_MIN_FONT_PX) out.push(`글자 ${cs.fontSize} (아이폰 확대): ${label}`);
        if (el.tagName === "SELECT") {
          for (const o of el.options) if (ctx2d.measureText(o.text).width > room - ARROW_PX) out.push(`선택지 잘림: ${label} → ${o.text}`);
        } else if (el.tagName === "INPUT" && el.placeholder && ctx2d.measureText(el.placeholder).width > room - (el.type === "search" ? ARROW_PX : 0)) {
          out.push(`안내 문구 잘림: ${el.placeholder}`);
        }
      }
      return [...new Set(out)];
    }, { ARROW_PX, IOS_MIN_FONT_PX });
    if (issues.length) console.log(width, r, issues);
  }
  await ctx.close();
}
await browser.close();
console.log("검사 끝 (알려진 예외: 폭 320에서 가장 긴 기술 이름 3개)");
