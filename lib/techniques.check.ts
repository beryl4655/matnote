// 실행: npm test. 기본 기술 사전이 60개이고 이름이 겹치지 않는지 확인한다 (이름으로 사용자 추가 기술 중복을 막기 때문).
import assert from "node:assert/strict";
import { DEFAULT_TECHNIQUES } from "./techniques.ts";

const EXPECTED_COUNT = 60;
const names = DEFAULT_TECHNIQUES.map((t) => t.nameKo);
assert.equal(names.length, EXPECTED_COUNT);
assert.equal(new Set(names).size, names.length, "중복된 기술 이름이 있습니다");
console.log("techniques: all checks passed");
