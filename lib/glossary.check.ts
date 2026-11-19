// 실행: node lib/glossary.check.ts
import assert from "node:assert/strict";
import { GLOSSARY, termsIn } from "./glossary.ts";

assert.equal(new Set(GLOSSARY.map((t) => t.term)).size, GLOSSARY.length); // 중복 없음
assert.ok(GLOSSARY.every((t) => t.meaning.endsWith("요.") || t.meaning.endsWith("요")), "해요체");
assert.deepEqual(termsIn("클로즈드 가드에서 언더훅을 잡고 스윕한다.").map((t) => t.term), ["가드", "클로즈드 가드", "스윕", "언더훅"]);
assert.deepEqual(termsIn("쉬림프로 공간을 만든다").map((t) => t.term), ["새우빼기"]);
assert.deepEqual(termsIn("마운트 유지", "마운트").map((t) => t.term), []);
assert.ok(termsIn("가드 클로즈드 가드 하프가드 패스 스윕 마운트 사이드 컨트롤 탭 초크").length <= 6);
// 기술 이름에 들어 있는 용어는 그 기술 화면에서 빼기
assert.ok(!termsIn("업아로 상대를 띄운다", "브릿지 (업아)").some((t) => t.term === "업아"));
assert.ok(!termsIn("쉬림프로 빠진다", "새우빼기 (쉬림프)").some((t) => t.term === "새우빼기"));
// 많으면 구체적인(긴) 용어를 남기고, 순서는 용어집 순서
const many = termsIn("가드 패스 스윕 마운트 탭 초크 그립 베이스 언더훅 오버훅 클로즈드 가드 사이드 컨트롤");
assert.equal(many.length, 6);
assert.ok(many.some((t) => t.term === "클로즈드 가드") && many.some((t) => t.term === "사이드 컨트롤"));
console.log("glossary: OK");
