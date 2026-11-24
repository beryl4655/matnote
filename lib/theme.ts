// 화면 테마는 이 기기의 보기 설정일 뿐이라 기록·백업과 따로 브라우저 저장소(localStorage)에 둔다.
export const THEME_KEY = "matnote.theme";
export const SPLASH_SEEN_KEY = "matnote.splashSeen"; // sessionStorage: 이번 실행에서 진입 화면을 봤는지
export const THEMES = [
  { value: "light", label: "밝게 (기본)" },
  { value: "dark", label: "어둡게" },
  { value: "system", label: "휴대폰 설정 따라가기" },
] as const;
export type Theme = (typeof THEMES)[number]["value"];

const DARK_QUERY = "(prefers-color-scheme: dark)";
// 휴대폰 상단 상태 표시줄 색: 앱 배경(globals.css --background)과 같게
export const LIGHT_BG = "#ffffff";
const DARK_BG = "#0a0a0a";
let memoryTheme: Theme | null = null; // 브라우저 저장이 막힌 환경에서 쓰는 대체 값

export function readTheme(): Theme {
  if (memoryTheme) return memoryTheme;
  try {
    const v = localStorage.getItem(THEME_KEY);
    return v === "dark" || v === "system" ? v : "light";
  } catch {
    return "light";
  }
}

export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia(DARK_QUERY).matches);
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? DARK_BG : LIGHT_BG);
}

export function saveTheme(theme: Theme) {
  memoryTheme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // 저장이 막힌 환경이면 이번 화면에만 적용한다.
  }
  applyTheme(theme);
}

// 첫 화면이 그려지기 전에 <head>에서 바로 실행하는 스크립트 (밝은 화면이 번쩍이지 않게).
// "휴대폰 설정 따라가기"일 때는 휴대폰 테마가 바뀌면 따라 바꾼다.
// 홈 화면 앱이면 상태 표시줄 높이의 절반(--splash-shift)을 재 둔다: 진입 화면 로고를 시작 이미지와 같은 자리에 두기 위해.
export const THEME_BOOT_SCRIPT = `(function(){try{if(sessionStorage.getItem(${JSON.stringify(SPLASH_SEEN_KEY)})==="1")document.documentElement.classList.add("splash-seen");}catch(e){}try{if(navigator.standalone||matchMedia("(display-mode: standalone)").matches){var s=(screen.height-innerHeight)/2;if(s>0&&s<60)document.documentElement.style.setProperty("--splash-shift",s+"px");}}catch(e){}try{var k=${JSON.stringify(THEME_KEY)},q=matchMedia(${JSON.stringify(DARK_QUERY)});var f=function(){var t=localStorage.getItem(k),d=t==="dark"||(t==="system"&&q.matches);document.documentElement.classList.toggle("dark",d);var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content",d?${JSON.stringify(DARK_BG)}:${JSON.stringify(LIGHT_BG)});};f();document.addEventListener("DOMContentLoaded",f);q.addEventListener("change",f);}catch(e){}})();`;
