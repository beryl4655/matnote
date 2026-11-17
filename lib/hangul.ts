// 한글 검색 도우미 (기술·대회·기록 검색 공용). DB 없이 node로 점검된다 (lib/hangul.check.ts).
const HANGUL_START = 0xac00;
const HANGUL_END = 0xd7a3;
const JUNG_JONG_COUNT = 588; // 중성 21 × 종성 28
const JONG_COUNT = 28;
const CHOSEONG = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
const IS_JAMO = /^[ㄱ-ㅎ]$/;
// 띄어쓰기와 이름에 섞인 문장부호는 무시한다 ("니 온 벨리" = "니온벨리", "백(Back) 테이크" = "백back테이크")
const IGNORED = /[\s·・\-_()[\]/.,'"’‘`~!?:;]/g;

const isSyllable = (code: number) => code >= HANGUL_START && code <= HANGUL_END;
const choOf = (code: number) => CHOSEONG[Math.floor((code - HANGUL_START) / JUNG_JONG_COUNT)];

// "암바" → "ㅇㅂ". 한글이 아닌 글자는 그대로 둔다.
export function toChoseong(text: string): string {
  return [...text].map((ch) => (isSyllable(ch.charCodeAt(0)) ? choOf(ch.charCodeAt(0)) : ch)).join("");
}

export function normalizeForSearch(text: string): string {
  return text.replace(IGNORED, "").toLowerCase();
}

// 검색어 한 글자가 본문 한 글자와 맞는지.
// - 초성만 친 글자(ㅇ)는 그 초성으로 시작하는 글자와 맞는다: "암ㅂ" → "암바"
// - 마지막 글자는 받침을 아직 안 친 상태일 수 있다: "싱그" → "싱글" (휴대폰 한글 키보드로 치는 도중)
function charMatches(t: string, q: string, isLast: boolean): boolean {
  if (t === q) return true;
  const tc = t.charCodeAt(0);
  if (!isSyllable(tc)) return false;
  if (IS_JAMO.test(q)) return choOf(tc) === q;
  const qc = q.charCodeAt(0);
  if (!isLast || !isSyllable(qc)) return false;
  const qHasNoJong = (qc - HANGUL_START) % JONG_COUNT === 0;
  return qHasNoJong && Math.floor((tc - HANGUL_START) / JONG_COUNT) === Math.floor((qc - HANGUL_START) / JONG_COUNT);
}

// 본문 안에서 검색어가 처음 맞는 위치 (없으면 -1). 이름 앞부분에 맞을수록 위로 올리는 데 쓴다.
export function matchIndex(text: string, query: string): number {
  const q = [...normalizeForSearch(query)];
  if (q.length === 0) return 0;
  const s = [...normalizeForSearch(text)];
  for (let i = 0; i + q.length <= s.length; i++) {
    if (q.every((ch, j) => charMatches(s[i + j], ch, j === q.length - 1))) return i;
  }
  return -1;
}

// 띄어쓰기·문장부호·대소문자 무시, 초성·섞어 치기·받침 치는 중까지 맞춘다.
export function matchesText(text: string, query: string): boolean {
  return matchIndex(text, query) >= 0;
}
