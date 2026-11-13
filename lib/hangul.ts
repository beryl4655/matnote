// 한글 초성 검색 도우미 (기술·도장 검색 공용). DB 없이 node로 점검된다.
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const JUNG_JONG_COUNT = 588; // 중성 21 × 종성 28
const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const ONLY_CHOSEONG = /^[ㄱ-ㅎ]+$/;

// "암바" → "ㅇㅂ". 한글이 아닌 글자는 그대로 둔다.
export function toChoseong(text: string): string {
  return [...text].map((ch) => {
    const code = ch.charCodeAt(0);
    return code >= HANGUL_START && code <= HANGUL_END ? CHOSEONG[Math.floor((code - HANGUL_START) / JUNG_JONG_COUNT)] : ch;
  }).join("");
}

// 검색어가 초성만이면 초성끼리, 아니면 글자 그대로 비교한다. 띄어쓰기·대소문자 무시.
export function matchesText(text: string, query: string): boolean {
  const q = query.replace(/\s/g, "").toLowerCase();
  if (!q) return true;
  const s = text.replace(/\s/g, "").toLowerCase();
  return ONLY_CHOSEONG.test(q) ? toChoseong(s).includes(q) : s.includes(q);
}
