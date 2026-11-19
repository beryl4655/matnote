// 사용법: playwright가 설치된 폴더에서 `node a11y-audit.mjs` (로컬 서버 127.0.0.1:4173에 out/ 을 띄운 뒤). 저장소에는 playwright를 넣지 않는다.
// 모바일 접근성 검사: 터치 크기(44px), 이름 없는 버튼·링크, 이름표 없는 입력칸, alt 없는 그림, 확대 금지, 제목 구조
import { webkit, devices } from "playwright";
const B = "http://127.0.0.1:4173";
const ROUTES = ["", "record/", "records/", "learn/", "learn/?tab=positions", "learn/?tab=belts", "learn/?tab=rules", "learn/position/?id=closed-guard", "learn/basics/", "community/", "learn/mine/", "learn/terms/", "learn/technique/?name=%EC%95%94%EB%B0%94", "competitions/", "settings/", "insights/", "insights/?tab=techniques", "insights/?tab=sparring", "search/#q=%EC%95%94%EB%B0%94", "badges/", "quiz/", "share/", "reminders/", "dojos/", "intro/"];
const MIN = 44;
const browser = await webkit.launch({ headless: true });
const ctx = await browser.newContext({ ...devices["iPhone 13"] });
const page = await ctx.newPage();
await page.goto(B + "/record/"); await page.waitForTimeout(6000);
await page.getByRole("button", { name: "암바", exact: true }).click();
await page.getByRole("button", { name: "+ 스파링 결과 추가" }).click();
await page.getByRole("combobox", { name: "서브미션 기술" }).selectOption({ index: 3 });
await page.getByRole("button", { name: "저장", exact: true }).click(); await page.waitForTimeout(1500);
const vp = await page.evaluate(() => document.querySelector('meta[name=viewport]')?.content);
console.log("viewport:", vp);
const all = {};
for (const r of ROUTES) {
  await page.goto(B + "/" + r); await page.waitForTimeout(1600);
  if (r === "record/") await page.getByRole("button", { name: "+ 스파링 결과 추가" }).click();
  const res = await page.evaluate((MIN) => {
    const out = { small: [], noName: [], noLabel: [], noAlt: [], h1: document.querySelectorAll("h1").length };
    const vis = (el) => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
    const name = (el) => (el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") && document.getElementById(el.getAttribute("aria-labelledby"))?.textContent || el.textContent || el.getAttribute("title") || el.querySelector("img[alt]")?.alt || "").trim();
    document.querySelectorAll("a[href], button, [role=button], summary, select, input:not([type=hidden]), textarea").forEach((el) => {
      if (!vis(el) || el.closest("[aria-hidden=true]")) return;
      const r = el.getBoundingClientRect();
      // 문장 속 링크는 예외 (WCAG 2.5.8 inline 예외)
      const inline = el.tagName === "A" && getComputedStyle(el).display === "inline";
      if (!inline && (r.height < MIN - 0.5 || r.width < MIN - 0.5) && !(el.tagName === "INPUT" && ["checkbox", "radio"].includes(el.type))) out.small.push(`${el.tagName.toLowerCase()} "${name(el).slice(0, 18)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
      if (["A", "BUTTON", "SUMMARY"].includes(el.tagName) || el.getAttribute("role") === "button") { if (!name(el)) out.noName.push(el.outerHTML.slice(0, 80)); }
      if (["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) {
        const labelled = el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || (el.id && document.querySelector(`label[for="${el.id}"]`)) || el.closest("label");
        if (!labelled) out.noLabel.push(el.outerHTML.slice(0, 90));
      }
    });
    document.querySelectorAll("img").forEach((img) => { if (vis(img) && !img.hasAttribute("alt")) out.noAlt.push(img.src.slice(-40)); });
    return out;
  }, MIN);
  all[r || "home"] = res;
}
const small = new Map();
for (const [r, res] of Object.entries(all)) {
  res.small.forEach((s) => small.set(s, [...(small.get(s) || []), r]));
  if (res.noName.length || res.noLabel.length || res.noAlt.length || res.h1 !== 1) console.log(r, { noName: res.noName, noLabel: res.noLabel, noAlt: res.noAlt, h1: res.h1 });
}
console.log("\n작은 터치 영역 (중복 제거):");
for (const [s, rs] of small) console.log(" ", s, "←", rs.length > 3 ? rs.length + "개 화면" : rs.join(","));
await browser.close();
