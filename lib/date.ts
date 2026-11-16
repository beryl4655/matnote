const MS_PER_MINUTE = 60_000;

// toISOString()은 UTC 기준이라 한국 새벽 시간대에 하루 전 날짜가 나온다. 기기 시간대 기준 YYYY-MM-DD.
export function localIsoDate(date: Date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * MS_PER_MINUTE).toISOString().slice(0, 10);
}

const WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

// "2026-11-16" → "11월 16일(월)". 기록·대회·홈에서 같은 모양으로 쓴다.
export function koreanDate(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${d.getUTCMonth() + 1}월 ${d.getUTCDate()}일(${WEEKDAYS[d.getUTCDay()]})`;
}
