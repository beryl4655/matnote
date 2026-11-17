// node lib/hangul.check.ts 로 실행하는 검색 비교 점검
import assert from "node:assert/strict";
import { matchIndex, matchesText, toChoseong } from "./hangul.ts";

assert.equal(toChoseong("암바"), "ㅇㅂ");
// 기본·띄어쓰기·대소문자
assert.ok(matchesText("싱글 레그 테이크다운", "싱글레그"));
assert.ok(matchesText("Rear Naked Choke", "naked"));
assert.ok(matchesText("Rear Naked Choke", "REAR NAKED"));
// 초성, 초성과 글자 섞어 치기
assert.ok(matchesText("암바", "ㅇㅂ"));
assert.ok(matchesText("트라이앵글 암바", "암ㅂ"));
assert.ok(matchesText("트라이앵글 암바", "ㅌㄹ이"));
assert.ok(!matchesText("기무라", "ㅇㅂ"));
// 받침 치는 중 (마지막 글자만)
assert.ok(matchesText("싱글 레그", "싱그"));
assert.ok(matchesText("리어 네이키드 초크", "초"));
assert.ok(!matchesText("싱글 레그", "시그"), "받침 생략은 마지막 글자만");
// 문장부호
assert.ok(matchesText("뒤구르기 (백 숄더 롤)", "백숄더롤"));
assert.ok(matchesText("카카오맵·네이버지도", "카카오맵네이버"));
assert.ok(matchesText("X-가드", "x가드"));
// 정규식 특수문자·빈 검색어로 오류가 나지 않는다
assert.ok(!matchesText("암바", "[(*+?"));
assert.ok(matchesText("암바", "   "));
assert.ok(!matchesText("", "암바"));
// 위치: 앞에서 맞을수록 작다
assert.equal(matchIndex("암바", "암바"), 0);
assert.ok(matchIndex("트라이앵글 암바", "암바") > 0);
console.log("hangul: all checks passed");
