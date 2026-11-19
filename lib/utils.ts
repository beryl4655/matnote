export { cn } from "cn"

// 화면 본문이 실제로 그려졌는지: 글자가 있고 "불러오는 중" 자리(data-loading, .loading-delayed)가 없을 때.
export function isMainReady() {
  const main = document.querySelector("main");
  return !!main?.textContent?.trim() && !main.querySelector("[data-loading], .loading-delayed");
}
