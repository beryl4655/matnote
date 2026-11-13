// 실행: npm test. 기본 기술 사전이 60개이고 이름이 겹치지 않는지 확인한다 (이름으로 사용자 추가 기술 중복을 막기 때문).
import assert from "node:assert/strict";
import { DEFAULT_TECHNIQUES, groupTechniques } from "./techniques.ts";

const EXPECTED_COUNT = 60;
const names = DEFAULT_TECHNIQUES.map((t) => t.nameKo);
assert.equal(names.length, EXPECTED_COUNT);
assert.equal(new Set(names).size, names.length, "중복된 기술 이름이 있습니다");
console.log("techniques: all checks passed");

const custom = { nameKo: "내 기술", position: "내 포지션", isCustom: true };
const groups = groupTechniques([...DEFAULT_TECHNIQUES, custom], "");
assert.equal(groups[0].position, "스탠딩");
assert.equal(groups.at(-1)?.position, "내 포지션");
assert.deepEqual(groupTechniques(DEFAULT_TECHNIQUES, "armbar").flatMap((g) => g.items.map((t) => t.nameKo)), ["암바", "파 사이드 암바", "S 마운트 암바"]);
assert.deepEqual(groupTechniques(DEFAULT_TECHNIQUES, "  "), groupTechniques(DEFAULT_TECHNIQUES, ""));
console.log("techniques: groupTechniques OK");
