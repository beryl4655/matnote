// 메모 속 영상·글 주소(http/https)를 찾아 누를 수 있는 링크로 보여 준다.
// 주소만 쓰고 그 사이트에서 제목·미리보기를 가져오지 않는다 (외부 요청 없음, 남의 그림·글을 앱에 담지 않음).
const URL_PATTERN = /https?:\/\/[^\s<>"']+/g;
const TRAILING_PUNCTUATION = /[.,;:!?)\]]+$/;
export const MAX_NOTE_LINKS = 5;

export type NoteLink = { href: string; label: string };

export function extractLinks(text: string): NoteLink[] {
  const seen = new Set<string>();
  const links: NoteLink[] = [];
  for (const raw of text.match(URL_PATTERN) ?? []) {
    const candidate = raw.replace(TRAILING_PUNCTUATION, "");
    let url: URL;
    try {
      url = new URL(candidate);
    } catch {
      continue;
    }
    if ((url.protocol !== "https:" && url.protocol !== "http:") || seen.has(url.href)) continue;
    seen.add(url.href);
    links.push({ href: url.href, label: url.hostname.replace(/^www\./, "") });
    if (links.length >= MAX_NOTE_LINKS) break;
  }
  return links;
}
