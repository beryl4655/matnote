import { icsAlarm, icsDate, icsJoin, icsStamp, icsText } from "./competitions.ts";

// 수련 알림: 서버 없이 휴대폰 캘린더의 반복 일정 + 알림으로 보낸다 (개인정보가 기기 밖으로 나가지 않음).
// 런타임 import 없이 순수 함수만 둔다 (node로 reminders.check.ts 실행).
const MS_PER_DAY = 86_400_000;
const MS_PER_MINUTE = 60_000;
const DAYS_PER_WEEK = 7;
const ICS_WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
export const REMIND_BEFORE_MIN = 30;
const TITLE = "주짓수 수련 🥋";

export interface PracticeReminder { days: number[]; time: string; durationMin: number } // days: 0(일)~6(토), time: "HH:MM"

// 오늘부터 7일 안에서 고른 요일 중 가장 빠른 날 (반복 일정의 첫날).
export function firstPracticeDate(days: number[], todayIso: string) {
  for (let i = 0; i < DAYS_PER_WEEK; i++) {
    const d = new Date(Date.parse(todayIso) + i * MS_PER_DAY);
    if (days.includes(d.getUTCDay())) return d.toISOString().slice(0, 10);
  }
  return todayIso;
}

const sortedDays = (days: number[]) => [...new Set(days)].sort();
const rrule = (days: number[]) => `RRULE:FREQ=WEEKLY;BYDAY=${sortedDays(days).map((d) => ICS_WEEKDAYS[d]).join(",")}`;

// 시간대 없는 '현지 시각' (YYYYMMDDTHHMMSS). 시작·끝 계산은 UTC 숫자로만 해서 기기 시간대와 무관하게 한다.
function localStamp(dateIso: string, time: string, plusMin = 0) {
  const t = new Date(Date.parse(`${dateIso}T${time}:00Z`) + plusMin * MS_PER_MINUTE).toISOString();
  return `${icsDate(t.slice(0, 10))}T${t.slice(11, 19).replace(/:/g, "")}`;
}

const description = (recordUrl: string) => `수련 끝나면 오늘 배운 기술을 매트노트에 기록하세요.\n${recordUrl}`;

// 고른 요일·시간에 매주 반복되는 "주짓수 수련" 일정. 시작 30분 전에 알림, 누르면 매트노트 기록 화면으로.
// origin: 지금 앱이 열린 주소(예: https://matnote.pages.dev) — 다른 곳에 배포해도 링크가 맞게.
export function buildPracticeReminderIcs(r: PracticeReminder, todayIso: string, nowIso: string, origin: string): string {
  const recordUrl = `${origin}/record/`;
  return icsJoin([
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//matnote//practice//KO",
    "BEGIN:VEVENT",
    `UID:practice-${icsStamp(nowIso)}@matnote`,
    `DTSTAMP:${icsStamp(nowIso)}`,
    `DTSTART:${localStamp(firstPracticeDate(sortedDays(r.days), todayIso), r.time)}`,
    `DURATION:PT${r.durationMin}M`,
    rrule(r.days),
    `SUMMARY:${icsText(TITLE)}`,
    `DESCRIPTION:${icsText(description(recordUrl))}`,
    `URL:${recordUrl}`,
    ...icsAlarm(`-PT${REMIND_BEFORE_MIN}M`, "곧 주짓수 수련 시간이에요"),
    "END:VEVENT",
    "END:VCALENDAR",
  ]);
}

// 안드로이드 구글 캘린더는 내려받은 캘린더 파일을 못 여는 경우가 많아, 구글 캘린더 "일정 추가" 화면 주소를 따로 만든다.
// (누를 때만 이동하며, 담기는 것은 고른 요일·시간과 일정 제목뿐이다. 알림은 구글 캘린더 기본 알림을 따른다.)
export function googleCalendarUrl(r: PracticeReminder, todayIso: string, origin: string) {
  const first = firstPracticeDate(sortedDays(r.days), todayIso);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: TITLE,
    dates: `${localStamp(first, r.time)}/${localStamp(first, r.time, r.durationMin)}`,
    recur: rrule(r.days),
    details: description(`${origin}/record/`),
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
