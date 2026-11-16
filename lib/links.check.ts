import assert from "node:assert/strict";
import { extractLinks, MAX_NOTE_LINKS } from "./links.ts";

const note = "골반 각도 중요. 영상: https://youtu.be/abc123, 인스타 https://www.instagram.com/p/xyz/ 참고.";
assert.deepEqual(extractLinks(note), [
  { href: "https://youtu.be/abc123", label: "youtu.be" },
  { href: "https://www.instagram.com/p/xyz/", label: "instagram.com" },
]);
// 주소가 아닌 것, 위험한 형식(javascript:)은 링크로 만들지 않는다
assert.deepEqual(extractLinks("javascript:alert(1) 그리고 ftp://x.com"), []);
// 같은 주소는 한 번만, 최대 개수 제한
assert.equal(extractLinks("https://a.com https://a.com").length, 1);
assert.equal(extractLinks(Array.from({ length: 8 }, (_, i) => `https://s${i}.com`).join(" ")).length, MAX_NOTE_LINKS);
console.log("links: all checks passed");
