// 사용법: playwright가 설치된 폴더에서 `node webkit-audit.mjs <캡처폴더> [캡처할경로,...]` (SCALE=1.3 이면 글자를 130%로 키워 검사).
// 저장소에는 playwright를 넣지 않는다 (검사 때만 따로 설치: npm i playwright && npx playwright install webkit).
// 아이폰 사파리 엔진(WebKit)으로 화면 전체를 검사한다.
// 상자가 영역 밖으로 나가는 것뿐 아니라, 상자 안의 "글자"가 상자(안쪽 여백 포함) 밖으로 삐져나오는 것까지 본다.
import { webkit, devices } from "playwright";

const BASE = "http://127.0.0.1:4173";
const OUT = process.argv[2] || ".";
const ROUTES = ["", "badges/", "competitions/", "dojos/", "insights/", "intro/", "learn/", "learn/?tab=positions", "learn/?tab=belts", "learn/?tab=rules", "learn/position/?id=closed-guard", "learn/basics/", "community/", "learn/mine/", "learn/terms/", "learn/technique/?name=%EC%95%94%EB%B0%94", "quiz/", "record/", "records/", "reminders/", "search/#q=%EC%95%94%EB%B0%94", "settings/", "share/"];
const PHONES = [
  { name: "small-320", opts: { ...devices["iPhone SE"], viewport: { width: 320, height: 640 } } },
  { name: "iPhone-SE-375", opts: devices["iPhone SE"] },
  { name: "iPhone-13-390", opts: devices["iPhone 13"] },
  { name: "iPhone-Pro-Max-430", opts: devices["iPhone 14 Pro Max"] },
];
const SCALE = Number(process.env.SCALE || 1);
const SHOT_ROUTES = new Set((process.argv[3] || "").split(",").filter(Boolean));

async function seed(page) {
  await page.goto(BASE + "/settings/");
  await page.waitForTimeout(1200);
  await page.getByRole("combobox", { name: "벨트" }).selectOption("blue");
  await page.waitForTimeout(600);
  await page.locator("input[aria-label=\"마지막 승급일\"]").fill("2026-03-01");
  await page.goto(BASE + "/record/");
  await page.waitForTimeout(1200);
  await page.getByRole("button", { name: "암바", exact: true }).click();
  await page.getByRole("button", { name: "+ 스파링 결과 추가" }).click();
  await page.locator("textarea").fill("배운 것: 싱글레그에서머리위치를상대가슴에붙이는것이핵심이었다아주긴메모줄바꿈테스트");
  await page.getByRole("button", { name: "저장", exact: true }).click();
  await page.waitForTimeout(1200);
}

function audit() {
  const vw = document.documentElement.clientWidth;
  const out = [];
  const inScroller = (el) => { for (let n = el; n; n = n.parentElement) { const o = getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  if (document.documentElement.scrollWidth > vw + 1) out.push({ kind: "가로 스크롤", w: document.documentElement.scrollWidth, vw });
  document.querySelectorAll("details").forEach((d) => (d.open = true));
  // 1) 글자: 텍스트 줄이 자기 상자의 안쪽(여백 제외) 밖으로 나가는지
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const host = t.parentElement;
    if (!host || inScroller(host) || host.closest("[aria-hidden=true],script,style,option,select")) continue;
    const cs = getComputedStyle(host);
    if (cs.visibility === "hidden" || cs.display === "none") continue;
    let box = host;
    while (box && getComputedStyle(box).display.startsWith("inline")) box = box.parentElement;
    const b = box.getBoundingClientRect();
    const bs = getComputedStyle(box);
    const innerLeft = b.left + parseFloat(bs.borderLeftWidth) + parseFloat(bs.paddingLeft);
    const innerRight = b.right - parseFloat(bs.borderRightWidth) - parseFloat(bs.paddingRight);
    const range = document.createRange();
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) {
      if (!r.width) continue;
      const over = Math.max(r.right - innerRight, innerLeft - r.left, r.right - vw, -r.left);
      if (over > 1) { out.push({ kind: "글자 넘침", text: t.textContent.trim().slice(0, 30), over: Math.round(over), box: box.tagName + "." + String(box.className).slice(0, 50) }); break; }
    }
  }
  // 2) 상자: 입력칸·버튼·카드가 화면이나 감싼 영역 밖으로 나가는지
  document.querySelectorAll("main *").forEach((el) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || inScroller(el.parentElement)) return;
    const label = el.tagName + " " + (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 30);
    if (r.right > vw + 1 || r.left < -1) out.push({ kind: "화면 밖", el: label, left: Math.round(r.left), right: Math.round(r.right) });
  });
  const seen = new Set();
  return out.filter((i) => { const k = i.kind + (i.text || i.el); if (seen.has(k)) return false; seen.add(k); return true; });
}

const browser = await webkit.launch({ headless: true });
const report = [];
for (const phone of PHONES) {
  const ctx = await browser.newContext(phone.opts);
  const page = await ctx.newPage();
  await seed(page);
  for (const route of ROUTES) {
    await page.goto(BASE + "/" + route);
    await page.waitForTimeout(1300);
    // 아이폰 글꼴이 더 넓거나 사파리 글자 크기를 키운 상황을 흉내 낸다
    if (SCALE !== 1) { await page.addStyleTag({ content: `html{font-size:${SCALE * 100}% !important} body{letter-spacing:0.02em}` }); await page.waitForTimeout(300); }
    const issues = await page.evaluate(audit);
    if (issues.length) report.push({ phone: phone.name, route: route || "/", issues });
    if (SHOT_ROUTES.has(route)) await page.screenshot({ path: `${OUT}/${route.replace(/\W+/g, "_") || "home"}-${phone.name}.png`, fullPage: true });
  }
  await ctx.close();
}
await browser.close();
console.log(JSON.stringify(report, null, 1));
console.log("화면 수:", ROUTES.length, "× 폰:", PHONES.length);
