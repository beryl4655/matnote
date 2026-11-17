// 대회 정보 점검 (개발자 컴퓨터에서만 실행: npm run check:data). 앱 안에서는 돌지 않는다.
// 끝난 대회·곧 마감·오래된 확인일·빠진 정보·열리지 않는 링크를 한국어로 알려 준다. 파일은 고치지 않는다.
import { readFileSync } from "node:fs";

const STALE_DAYS = 14;
const DEADLINE_SOON_DAYS = 7;
const FETCH_TIMEOUT_MS = 20000;
const MS_PER_DAY = 86400000;
const OPTIONAL_INFO = { venue: "장소", registrationDeadline: "접수 마감", format: "도복·노기", rules: "규정" };

const competitions = JSON.parse(readFileSync(new URL("../data/competitions.json", import.meta.url), "utf8"));
const today = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10); // 한국 날짜
const daysFrom = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / MS_PER_DAY);
const label = (c) => `${c.id} ${c.name}`;

// 날짜가 틀리면 아래 비교가 조용히 빠지므로 먼저 따로 알린다 (형식 YYYY-MM-DD + 실제 있는 날짜)
const DATE_FIELDS = ["startDate", "endDate", "registrationDeadline", "verifiedAt"];
const isValidDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s);
const badDates = competitions.flatMap((c) => DATE_FIELDS.filter((k) => c[k] != null && !(typeof c[k] === "string" && isValidDate(c[k]))).map((k) => `${label(c)} — ${k}: ${JSON.stringify(c[k])}`));
const noStart = competitions.filter((c) => !c.startDate || !c.verifiedAt).map((c) => `${label(c)} — 시작일 또는 확인일 없음`);

const ended = competitions.filter((c) => (c.endDate ?? c.startDate) < today);
const upcoming = competitions.filter((c) => !ended.includes(c));
const deadlineSoon = upcoming.filter((c) => c.registrationDeadline && daysFrom(today, c.registrationDeadline) >= 0 && daysFrom(today, c.registrationDeadline) <= DEADLINE_SOON_DAYS);
const stale = upcoming.filter((c) => daysFrom(c.verifiedAt, today) > STALE_DAYS);
const missing = upcoming.map((c) => [c, Object.entries(OPTIONAL_INFO).filter(([k]) => !c[k]).map(([, v]) => v)]).filter(([, m]) => m.length);

// 공식 페이지가 아직 열리는지 (봇 차단 403은 "사람이 직접 확인" 으로 따로 표시)
// 협회 사이트처럼 가끔 느린 곳이 있어 한 번 더 시도하고, 그래도 안 되면 이유를 남긴다
async function status(url, retry = 1) {
  try {
    const res = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(FETCH_TIMEOUT_MS), headers: { "User-Agent": "Mozilla/5.0 (matnote data check)" } });
    return res.status;
  } catch (e) {
    if (retry > 0) return status(url, retry - 1);
    return `열리지 않음(${e.cause?.code ?? e.name})`;
  }
}
const urls = [...new Set(upcoming.flatMap((c) => [c.url, ...c.sources].filter(Boolean)))];
const results = await Promise.all(urls.map(async (u) => [u, await status(u)]));
const broken = results.filter(([, s]) => s !== 200 && s !== 403);
const blocked = results.filter(([, s]) => s === 403);

const section = (title, lines) => console.log(`\n■ ${title} (${lines.length})\n${lines.length ? lines.map((l) => `  - ${l}`).join("\n") : "  - 없음"}`);
console.log(`대회 정보 점검 · 기준일 ${today} · 전체 ${competitions.length}개 (예정 ${upcoming.length}개)`);
section("잘못된 날짜 — 먼저 고치세요 (아래 결과에서 빠질 수 있음)", [...badDates, ...noStart]);
section("이미 끝난 대회 — 삭제 후보", ended.map((c) => `${label(c)} (${c.endDate ?? c.startDate})`));
section(`${DEADLINE_SOON_DAYS}일 안에 접수 마감`, deadlineSoon.map((c) => `${label(c)} — 마감 ${c.registrationDeadline} (D-${daysFrom(today, c.registrationDeadline)})`));
section(`${STALE_DAYS}일 넘게 다시 확인 안 함`, stale.map((c) => `${label(c)} — 마지막 확인 ${c.verifiedAt}`));
section("빠진 정보", missing.map(([c, m]) => `${label(c)} — ${m.join(", ")}`));
section("열리지 않는 링크", broken.map(([u, s]) => `${s} ${u}`));
section("자동 접속을 막는 사이트 (사람이 직접 확인)", blocked.map(([u]) => u));
