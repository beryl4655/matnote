export { cn } from "cn"

// 화면 본문이 실제로 그려졌는지: 글자가 있고 "불러오는 중" 자리(data-loading, .loading-delayed)가 없을 때.
// 본문 밖(body)에 그리는 전체 화면(앱 소개, data-screen)이 떠 있으면 그것으로 준비된 것으로 본다.
export function isMainReady() {
  if (document.querySelector("[data-screen]")) return true;
  const main = document.querySelector("main");
  return !!main?.textContent?.trim() && !main.querySelector("[data-loading], .loading-delayed");
}
