// 실행: npm test. 교본 데이터(data/techniques.json)가 형식에 맞고, 예전 기본 기술 60개 이름이 그대로 남아 있는지 확인한다
// (기록은 기술 id로, 업데이트·복원 때 보충은 이름으로 연결되므로 이름이 바뀌면 같은 기술이 둘로 갈라진다).
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { TECHNIQUE_POSITIONS, groupTechniques, matchesTechnique, missingDefaults, siblingTechniques, STARTER_TECHNIQUES, toChoseong, toDefaultTechniques } from "./techniques.ts";
import { BASIC_GROUPS } from "./basics.ts";
import { GI_OPTIONS, LEVELS, START_POSITIONS, TECHNIQUE_TYPES, type TechniqueGuide } from "./techniqueGuide.ts";

const MIN_TECHNIQUES = 150;
const MIN_STEPS = 3;
const LEGACY_NAMES = ["더블 레그 테이크다운", "싱글 레그 테이크다운", "앵클 픽", "오소토가리", "스냅다운", "가드 풀", "길로틴 초크", "암바", "트라이앵글 초크", "오모플라타", "기무라", "루프 초크", "시저 스윕", "힙 범프 스윕", "플라워 스윕", "버터플라이 스윕", "데라히바 스윕", "X 가드 스윕", "스파이더 가드 스윕", "오버헤드 스윕", "베림볼로", "가드 리텐션", "올드스쿨 스윕", "딥 하프 가드 스윕", "도그파이트 스윕", "토리안도 패스", "니 슬라이스 패스", "더블 언더 패스", "오버 언더 패스", "스택 패스", "레그 드래그", "롱스텝 패스", "X 패스", "아메리카나", "페이퍼 커터 초크", "다스 초크", "니 온 벨리", "파 사이드 암바", "크로스 칼라 초크", "에제키엘 초크", "암 트라이앵글 초크", "S 마운트 암바", "리어 네이키드 초크", "보우 앤 애로우 초크", "슬라이딩 칼라 초크", "백 테이크", "바디 트라이앵글", "클락 초크", "크루시픽스", "스트레이트 풋락", "니바", "토홀드", "힐훅", "카프 슬라이서", "엘보 이스케이프", "브릿지 앤 롤", "사이드 가드 리커버리", "백 이스케이프", "테크니컬 스탠드업", "그랜비 롤"];

const guides = JSON.parse(readFileSync(new URL("../data/techniques.json", import.meta.url), "utf8")) as TechniqueGuide[];
const names = guides.map((g) => g.nameKo);
const index = JSON.parse(readFileSync(new URL("../data/techniqueIndex.json", import.meta.url), "utf8"));
assert.deepEqual(index, guides.map(({ nameKo, nameEn, position, startPosition, type, level, image }) => ({ nameKo, nameEn, position, startPosition, type, level, ...(image ? { image } : {}) })), "techniqueIndex.json이 교본과 다릅니다 (merge 스크립트로 다시 생성)");

assert.ok(guides.length >= MIN_TECHNIQUES, `교본 ${guides.length}개`);
assert.equal(new Set(names).size, names.length, "중복된 기술 이름이 있습니다");
LEGACY_NAMES.forEach((n) => assert.ok(names.includes(n), `예전 기본 기술 빠짐: ${n}`));
for (const g of guides) {
  const where = `[${g.nameKo}]`;
  assert.ok(TECHNIQUE_POSITIONS.includes(g.position), `${where} position ${g.position}`);
  assert.ok(g.startPosition in START_POSITIONS, `${where} startPosition ${g.startPosition}`);
  assert.ok((TECHNIQUE_TYPES as readonly string[]).includes(g.type), `${where} type ${g.type}`);
  assert.ok((LEVELS as readonly string[]).includes(g.level), `${where} level ${g.level}`);
  assert.ok((GI_OPTIONS as readonly string[]).includes(g.gi), `${where} gi ${g.gi}`);
  assert.ok(g.summary && g.steps.length >= MIN_STEPS && g.keyPoints.length > 0 && g.mistakes.length > 0, `${where} 내용 부족`);
  assert.ok(g.sources.length > 0 && g.sources.every((u) => /^https:\/\//.test(u)), `${where} 출처`);
  assert.ok(!g.steps.some((s) => /^[①-⑳\d]/.test(s.trim())), `${where} 단계 앞 번호는 앱이 붙임`);
}

const defaults = toDefaultTechniques(guides);
const custom = { nameKo: "내 기술", position: "내 포지션", isCustom: true };
const groups = groupTechniques([...defaults, custom], "");
assert.equal(groups[0].position, "스탠딩");
assert.equal(groups.at(-1)?.position, "내 포지션");
assert.ok(groupTechniques(defaults, "armbar").flatMap((g) => g.items).some((t) => t.nameKo === "암바"));
assert.deepEqual(groupTechniques(defaults, "  "), groupTechniques(defaults, ""));
// 내 메모 내용으로도 찾는다
const noteHit = groupTechniques(defaults, "관장님", new Map([["기무라", "관장님 팁: 손목 먼저"]])).flatMap((g) => g.items).map((t) => t.nameKo);
assert.deepEqual(noteHit, ["기무라"]);

// 예전 60개만 있던 기기에 업데이트하면 나머지만 더해진다
const legacyRows = defaults.filter((t) => LEGACY_NAMES.includes(t.nameKo)).map((t, i) => ({ ...t, id: i + 1 }));
assert.equal(missingDefaults(legacyRows, defaults).length, defaults.length - LEGACY_NAMES.length);
assert.equal(missingDefaults([...defaults, custom], defaults).length, 0);
// 핵심 장면 그림이 지정된 기술은 파일이 있어야 한다
for (const g of guides.filter((x) => x.image)) {
  assert.ok(existsSync(new URL(`../public/techniques/${g.image}.webp`, import.meta.url)), `기술 그림 없음: ${g.nameKo}`);
}
// 시작 자세마다 앱 그림이 있어야 한다 (없으면 화면에 깨진 그림이 보임)
for (const key of Object.keys(START_POSITIONS)) {
  assert.ok(existsSync(new URL(`../public/positions/${key}.webp`, import.meta.url)), `자세 그림 없음: ${key}`);
}
// 초성·띄어쓰기 무시 검색
assert.equal(toChoseong("암바"), "ㅇㅂ");
assert.ok(matchesTechnique({ nameKo: "암바" }, "ㅇㅂ"));
assert.ok(matchesTechnique({ nameKo: "트라이앵글 초크" }, "ㅌㄹㅇㅇㄱㅊㅋ"));
assert.ok(matchesTechnique({ nameKo: "리어 네이키드 초크" }, "네이키드초크"));
assert.ok(matchesTechnique({ nameKo: "암바", nameEn: "Armbar" }, "arm bar"));
assert.ok(!matchesTechnique({ nameKo: "기무라" }, "ㅇㅂ"));
// 이전·다음 기술은 같은 포지션 안에서만
const firstGuard = guides.find((g) => g.position === "가드")!;
const sib = siblingTechniques(guides, firstGuard.nameKo);
assert.equal(sib.prev, undefined);
assert.equal(sib.next?.position, "가드");
assert.equal(siblingTechniques(guides, sib.next!.nameKo).prev, firstGuard);
assert.deepEqual(siblingTechniques(guides, "없는 기술"), {});
console.log(`techniques: all checks passed (교본 ${guides.length}개)`);

// 기록 화면 기본기 칩: 교본 이름이 바뀌면 조용히 빠지지 않도록 모두 교본에 있어야 한다.
const guideNames = new Set(guides.map((g) => g.nameKo));
assert.deepEqual(STARTER_TECHNIQUES.filter((n) => !guideNames.has(n)), []);
console.log("techniques: starter names OK");

// 흰띠 첫걸음 묶음도 교본 이름과 같아야 한다 (이름이 바뀌면 조용히 빠지지 않게).
assert.deepEqual(BASIC_GROUPS.flatMap((g) => g.names).filter((n) => !guideNames.has(n)), []);
console.log("techniques: basics names OK");
