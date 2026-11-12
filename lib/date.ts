const MS_PER_MINUTE = 60_000;

// toISOString()은 UTC 기준이라 한국 새벽 시간대에 하루 전 날짜가 나온다. 기기 시간대 기준 YYYY-MM-DD.
export function localIsoDate(date: Date = new Date()) {
  return new Date(date.getTime() - date.getTimezoneOffset() * MS_PER_MINUTE).toISOString().slice(0, 10);
}
