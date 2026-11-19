// 실행: node lib/glossary.check.ts
import assert from "node:assert/strict";
import { GLOSSARY, termsIn } from "./glossary.ts";

assert.equal(new Set(GLOSSARY.map((t) => t.term)).size, GLOSSARY.length); // 중복 없음
assert.ok(GLOSSARY.every((t) => t.meaning.endsWith("요.") || t.meaning.endsWith("요")), "해요체");
assert.deepEqual(termsIn("클로즈드 가드에서 언더훅을 잡고 스윕한다.").map((t) => t.term), ["가드", "클로즈드 가드", "스윕", "언더훅"]);
assert.deepEqual(termsIn("쉬림프로 공간을 만든다").map((t) => t.term), ["새우빼기"]);
assert.deepEqual(termsIn("마운트 유지", "마운트").map((t) => t.term), []);
assert.ok(termsIn("가드 클로즈드 가드 하프가드 패스 스윕 마운트 사이드 컨트롤 탭 초크").length <= 6);
console.log("glossary: OK");
