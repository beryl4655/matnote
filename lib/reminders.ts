import { icsAlarm, icsDate, icsStamp, icsText } from "./competitions.ts";

// 수련 알림: 서버 없이 휴대폰 캘린더의 반복 일정 + 알림으로 보낸다 (개인정보가 기기 밖으로 나가지 않음).
// 런타임 import 없이 순수 함수만 둔다 (node로 reminders.check.ts 실행).
const MS_PER_DAY = 86_400_000;
const DAYS_PER_WEEK = 7;
const ICS_WEEKDAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
export const REMIND_BEFORE_MIN = 30;
const RECORD_URL = "https://matnote.pages.dev/record/";

export interface PracticeReminder { days: number[]; time: string; durationMin: number } // days: 0(일)~6(토), time: "HH:MM"

// 오늘부터 7일 안에서 고른 요일 중 가장 빠른 날 (반복 일정의 첫날).
export function firstPracticeDate(days: number[], todayIso: string) {
  for (let i = 0; i < DAYS_PER_WEEK; i++) {
    const d = new Date(Date.parse(todayIso) + i * MS_PER_DAY);
    if (days.includes(d.getUTCDay())) return d.toISOString().slice(0, 10);
  }
  return todayIso;
}

// 고른 요일·시간에 매주 반복되는 "주짓수 수련" 일정. 시작 30분 전에 알림, 누르면 매트노트 기록 화면으로.
export function buildPracticeReminderIcs(r: PracticeReminder, todayIso: string, nowIso: string): string {
  const sorted = [...new Set(r.days)].sort();
  const start = `${icsDate(firstPracticeDate(sorted, todayIso))}T${r.time.replace(":", "")}00`; // 시간대 없는 '현지 시각'
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//matnote//practice//KO",
    "BEGIN:VEVENT",
    `UID:practice-${icsStamp(nowIso)}@matnote`,
    `DTSTAMP:${icsStamp(nowIso)}`,
    `DTSTART:${start}`,
    `DURATION:PT${r.durationMin}M`,
    `RRULE:FREQ=WEEKLY;BYDAY=${sorted.map((d) => ICS_WEEKDAYS[d]).join(",")}`,
    `SUMMARY:${icsText("주짓수 수련 🥋")}`,
    `DESCRIPTION:${icsText(`수련 끝나면 오늘 배운 기술을 매트노트에 기록하세요.\n${RECORD_URL}`)}`,
    `URL:${RECORD_URL}`,
    ...icsAlarm(`-PT${REMIND_BEFORE_MIN}M`, "곧 주짓수 수련 시간이에요"),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
}
