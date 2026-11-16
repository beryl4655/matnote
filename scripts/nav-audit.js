// 크롬 개발자 도구 evaluate_script로 실행하는 화면 구조 검사. 로컬에서 out 폴더를 띄운 뒤 실행.
// 링크 대상 존재, 깨진 그림, 작은 터치 영역(40px 미만), 화면 오류를 화면 16개에서 찾는다.
/* eslint-disable */
async () => {
  const ROUTES = ["", "badges/", "competitions/", "dojos/", "insights/", "intro/", "learn/", "learn/position/", "learn/technique/", "quiz/", "record/", "records/", "reminders/", "search/", "settings/", "share/"];
  const MIN_TOUCH_PX = 40;
  const WIDTH = 375;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const issues = [];
  const linkTargets = new Set();
  const pageErrors = [];

  for (const route of ROUTES) {
    const f = document.createElement("iframe");
    f.style.cssText = `width:${WIDTH}px;height:800px;border:0;position:absolute;left:0;top:0`;
    f.src = "/" + route;
    document.body.appendChild(f);
    await new Promise((r) => (f.onload = r));
    f.contentWindow.addEventListener("error", (e) => pageErrors.push({ route, msg: String(e.message) }));
    await wait(1500);
    const doc = f.contentDocument;
    const name = route || "/";
    if (doc.body.innerText.includes("Application error") || doc.body.innerText.includes("This page could not be found")) issues.push({ route: name, kind: "화면 오류" });
    doc.querySelectorAll("a[href]").forEach((a) => {
      const u = new URL(a.getAttribute("href"), f.contentWindow.location.href);
      if (u.origin === location.origin) linkTargets.add(u.pathname + u.search);
    });
    doc.querySelectorAll("img").forEach((img) => { if (img.complete && img.naturalWidth === 0) issues.push({ route: name, kind: "깨진 그림", src: img.getAttribute("src") }); });
    doc.querySelectorAll("a,button,select,input,[role=button],[role=tab]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height || f.contentWindow.getComputedStyle(el).visibility === "hidden") return;
      // 글 속 링크(문장 안)는 높이 대신 줄 단위라 제외
      if (el.tagName === "A" && f.contentWindow.getComputedStyle(el).display === "inline") return;
      if (el.type === "checkbox" || el.type === "radio" || el.type === "file" || el.type === "hidden") return;
      if (Math.min(r.width, r.height) < MIN_TOUCH_PX) issues.push({ route: name, kind: "작은 터치", el: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().slice(0, 24), size: `${Math.round(r.width)}x${Math.round(r.height)}` });
    });
    f.remove();
  }

  const broken = [];
  for (const p of linkTargets) {
    const path = p.split("?")[0];
    const res = await fetch(path);
    const text = await res.text();
    if (!res.ok || text.includes("This page could not be found")) broken.push(p);
  }
  return { linkCount: linkTargets.size, broken, pageErrors, issueCount: issues.length, issues: issues.slice(0, 80) };
}
