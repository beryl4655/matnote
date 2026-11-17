// node lib/search.check.ts 로 실행하는 통합 검색 순서 점검
import assert from "node:assert/strict";
import { rankByMatch } from "./search.ts";
import index from "../data/techniqueIndex.json" with { type: "json" };

const names = (q: string) => rankByMatch(index, (t) => [t.nameKo, t.nameEn], q).map((t) => t.nameKo);

assert.equal(names("암바")[0], "암바", "이름이 똑같은 기술이 맨 위");
assert.ok(names("암바").indexOf("암바 방어 (히치하이커)") < names("암바").indexOf("트라이앵글 암바"), "앞부분이 맞는 기술이 먼저");
assert.equal(names("ㅇㅂ")[0], "암바");
assert.ok(names("싱그").includes("싱글 레그 테이크다운"), "받침 치는 중에도 찾음");
assert.ok(names("armbar").includes("암바"), "영어 이름으로도 찾음");
assert.ok(names("니온벨리").includes("니 온 벨리"));
assert.deepEqual(names("zzzz"), []);
assert.deepEqual(rankByMatch([{ a: "가" }, { a: undefined }], (x) => [x.a], "가").length, 1, "빈 칸이 있어도 오류 없음");
console.log("search: all checks passed");
