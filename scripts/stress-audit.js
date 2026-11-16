// 크롬 개발자 도구 evaluate_script에 그대로 넘기는 함수 식이라 린트 대상에서 뺀다. 사용법: 로컬에서 out 폴더를 띄운 뒤 실행.
/* eslint-disable */
async () => {
  const ROUTES = ["", "badges/", "competitions/", "dojos/", "insights/", "intro/", "learn/", "learn/position/", "learn/technique/", "quiz/", "record/", "records/", "reminders/", "search/", "settings/", "share/"];
  const WIDTHS = [320, 375, 414];
  const LONG = "아주아주긴기술이름테스트용문자열아주아주긴기술이름테스트용문자열";
  const TOLERANCE_PX = 1;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const issues = [];
  let checked = 0;

  // 아이폰처럼 날짜·시간 칸 기본 폭이 큰 상황 + 긴 항목·긴 입력값을 강제로 만든다
  function stress(doc) {
    const st = doc.createElement("style");
    st.textContent = "input[type=date]::-webkit-datetime-edit,input[type=time]::-webkit-datetime-edit{min-width:360px}";
    doc.head.appendChild(st);
    doc.querySelectorAll("details").forEach((d) => (d.open = true));
    doc.querySelectorAll("select").forEach((s) => { const o = doc.createElement("option"); o.textContent = LONG; s.appendChild(o); });
    doc.querySelectorAll("input:not([type]),input[type=text],input[type=search],input[type=url],textarea").forEach((i) => { i.size = 60; i.value = LONG; });
  }

  function label(el) {
    return (el.tagName + " " + (el.getAttribute("aria-label") || el.textContent || el.getAttribute("type") || "").trim().slice(0, 30));
  }

  function audit(doc, win, route, width) {
    const vw = win.innerWidth;
    if (doc.documentElement.scrollWidth > vw + TOLERANCE_PX) issues.push({ route, width, kind: "가로 스크롤", detail: doc.documentElement.scrollWidth });
    doc.querySelectorAll("input,select,textarea,button,a,label,p,h1,h2,h3,li,span").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (!r.width || win.getComputedStyle(el).visibility === "hidden") return;
      checked++;
      // 옆으로 밀어서 보는 줄(필터 칩 등) 안의 항목은 화면 밖에 있는 게 정상
      const inScroller = (() => { for (let n = el.parentElement; n; n = n.parentElement) { const o = win.getComputedStyle(n).overflowX; if (o === "auto" || o === "scroll") return true; } return false; })();
      if (inScroller) return;
      if (r.right > vw + TOLERANCE_PX || r.left < -TOLERANCE_PX) { issues.push({ route, width, kind: "화면 밖", el: label(el), right: Math.round(r.right) }); return; }
      if (!el.matches("input,select,textarea")) return;
      // 입력칸이 자기를 감싼 영역(테두리 카드·섹션·폼) 밖으로 나가는지
      const box = el.parentElement.closest("section,form,li,[class*='border'],[class*='rounded']");
      if (!box) return;
      const b = box.getBoundingClientRect();
      if (r.right > b.right + TOLERANCE_PX || r.left < b.left - TOLERANCE_PX) issues.push({ route, width, kind: "영역 밖", el: label(el), over: Math.round(r.right - b.right) });
    });
  }

  for (const width of WIDTHS) {
    for (const route of ROUTES) {
      const f = document.createElement("iframe");
      f.style.cssText = `width:${width}px;height:800px;border:0;position:absolute;left:0;top:0`;
      f.src = "/" + route;
      document.body.appendChild(f);
      await new Promise((r) => (f.onload = r));
      await wait(1200);
      const doc = f.contentDocument;
      const add = [...doc.querySelectorAll("button")].find((b) => b.textContent.includes("스파링 결과 추가"));
      if (add) { add.click(); add.click(); await wait(300); }
      stress(doc);
      await wait(300);
      audit(doc, f.contentWindow, route || "/", width);
      f.remove();
    }
  }
  return { checked, issueCount: issues.length, issues: issues.slice(0, 60) };
}
