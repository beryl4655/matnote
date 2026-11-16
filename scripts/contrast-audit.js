// 크롬 개발자 도구 evaluate_script로 실행하는 글자 대비 검사. 로컬에서 out 폴더를 띄운 뒤 실행.
// 밝은·어두운 테마에서 화면 16개의 글자와 배경 대비가 WCAG AA(작은 글자 4.5, 큰 글자 3) 아래인 곳을 찾는다.
/* eslint-disable */
async () => {
  const ROUTES = ["", "badges/", "competitions/", "dojos/", "insights/", "intro/", "learn/", "learn/position/", "learn/technique/", "quiz/", "record/", "records/", "reminders/", "search/", "settings/", "share/"];
  const THEMES = ["light", "dark"];
  const MIN_NORMAL = 4.5;
  const MIN_LARGE = 3;
  const LARGE_PX = 24;
  const LARGE_BOLD_PX = 18.66;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const issues = [];
  const ctx = document.createElement("canvas").getContext("2d");

  // oklch·lab 등 어떤 색 표기든 캔버스로 sRGB로 바꾼다
  function rgba(color) {
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#000"; ctx.fillStyle = color;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    return [r, g, b, a / 255];
  }
  const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const blend = (top, bottom) => top.slice(0, 3).map((c, i) => c * top[3] + bottom[i] * (1 - top[3]));

  function background(win, el) {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      const c = rgba(win.getComputedStyle(n).backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; }
    }
    let base = [255, 255, 255];
    for (const l of layers.reverse()) base = blend(l, base);
    return base;
  }

  for (const theme of THEMES) {
    localStorage.setItem("matnote.theme", theme);
    for (const route of ROUTES) {
      const f = document.createElement("iframe");
      f.style.cssText = "width:375px;height:800px;border:0;position:absolute;left:0;top:0";
      f.src = "/" + route;
      document.body.appendChild(f);
      await new Promise((r) => (f.onload = r));
      await wait(1200);
      const doc = f.contentDocument, win = f.contentWindow;
      doc.querySelectorAll("details").forEach((d) => (d.open = true));
      const seen = new Set();
      doc.querySelectorAll("body *").forEach((el) => {
        const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
        if (!own || !el.getBoundingClientRect().width) return;
        const cs = win.getComputedStyle(el);
        if (cs.visibility === "hidden" || Number(cs.opacity) === 0) return;
        if (el.closest("[aria-hidden=true]")) return;
        const bg = background(win, el);
        const fg = blend(rgba(cs.color), bg);
        const L1 = lum(fg), L2 = lum(bg);
        const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const px = parseFloat(cs.fontSize), bold = Number(cs.fontWeight) >= 700;
        const min = px >= LARGE_PX || (bold && px >= LARGE_BOLD_PX) ? MIN_LARGE : MIN_NORMAL;
        // 꺼진 버튼은 일부러 흐리게 둔 것이라 제외
        if (el.closest("button:disabled,[aria-disabled=true]")) return;
        if (ratio < min) {
          const text = el.textContent.trim().slice(0, 24);
          const key = theme + route + text;
          if (!seen.has(key)) { seen.add(key); issues.push({ theme, route: route || "/", text, ratio: Math.round(ratio * 100) / 100, need: min }); }
        }
      });
      f.remove();
    }
  }
  localStorage.setItem("matnote.theme", "light");
  return { issueCount: issues.length, issues: issues.slice(0, 60) };
}
