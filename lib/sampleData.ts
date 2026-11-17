import { db } from "@/lib/db";
import { shiftDays } from "@/lib/insights";
import { localIsoDate } from "@/lib/date";
import { deleteRecord, saveRecord } from "@/lib/recordStore";
import type { RecordInput, SparringInput } from "@/lib/record";

// 화면 확인용 예시 기록 (설정 화면 주소 끝에 #demo 를 붙였을 때만 버튼이 보인다).
// 메모 앞의 표시로 예시를 구분한다 — 따로 칸을 만들면 백업·복원 때 사라져 진짜 기록과 섞이기 때문.
export const SAMPLE_NOTE_PREFIX = "[예시]";

type SparringSample = [SparringInput["partnerBelt"], SparringInput["result"], string];
interface Sample { daysAgo: number; type: RecordInput["type"]; min: number; techniques: string[]; note: string; sparring?: SparringSample[] }

// 화면이 달라지는 경우만 골랐다: 이번 주·지난주(다시 보기)·지난달, 유형 3가지, 기술 1~5개,
// 긴 기술 이름, 메모 없음·여러 줄 메모, 스파링 없음·1건·3건(벨트·결과 섞어서).
const SAMPLES: Sample[] = [
  { daysAgo: 0, type: "class", min: 60, techniques: ["암바", "트라이앵글 초크"], note: "암바 마무리할 때 무릎 조이기" },
  { daysAgo: 2, type: "open_mat", min: 120, techniques: ["가드 풀"], note: "", sparring: [["blue", "got_tapped", "트라이앵글 초크"], ["white", "tapped", "암바"], ["purple", "got_tapped", "기무라"]] },
  { daysAgo: 6, type: "class", min: 90, techniques: ["더블 레그 테이크다운", "싱글 레그 테이크다운", "스프롤", "프론트 헤드락", "길로틴 초크"], note: "배운 것: 레벨 체인지\n막힌 것: 스프롤 당하면 그냥 깔림\n다음에: 머리 위치 먼저" },
  { daysAgo: 8, type: "drill", min: 60, techniques: ["프레임 힙 이스케이프 가드 리커버리"], note: "", sparring: [["white", "tapped", "기무라"]] },
  { daysAgo: 9, type: "class", min: 90, techniques: ["시저 스윕", "힙 범프 스윕"], note: "힙 범프는 상대가 앉아 있을 때만" },
  { daysAgo: 13, type: "open_mat", min: 90, techniques: [], note: "체력 훈련 위주, 기술은 따로 안 배움" },
  { daysAgo: 16, type: "class", min: 60, techniques: ["기무라", "루프 초크"], note: "" },
  { daysAgo: 20, type: "class", min: 90, techniques: ["오모플라타"], note: "오모플라타에서 상대가 굴러 나감. 허리 잡기", sparring: [["brown", "got_tapped", "오모플라타"]] },
  { daysAgo: 27, type: "drill", min: 60, techniques: ["스냅다운", "암 드래그"], note: "" },
  { daysAgo: 34, type: "class", min: 120, techniques: ["플라워 스윕"], note: "첫 수업. 다 낯설다" },
];

export async function addSampleRecords(): Promise<number> {
  const techniques = await db.techniques.toArray();
  const idOf = (name: string) => techniques.find((t) => t.nameKo === name)?.id ?? 0;
  const today = localIsoDate();
  for (const s of SAMPLES) {
    const sparring = (s.sparring ?? []).map(([partnerBelt, result, tech], i) => ({ roundNo: i + 1, partnerBelt, result, techniqueId: idOf(tech) }));
    await saveRecord({
      date: shiftDays(today, -s.daysAgo), type: s.type, durationMin: s.min,
      techniqueIds: s.techniques.map(idOf).filter(Boolean),
      note: sampleNote(s),
      sparring: sparring.filter((e) => e.techniqueId),
    });
  }
  return SAMPLES.length;
}

// 지울 때는 "[예시]로 시작"이 아니라 넣었던 메모와 글자까지 똑같은 기록만 예시로 본다.
// 사용자가 우연히 [예시]로 시작하는 메모를 썼거나 예시 메모를 고쳤다면 진짜 기록으로 두고 지우지 않는다.
const sampleNote = (s: Sample) => `${SAMPLE_NOTE_PREFIX} ${s.note}`.trim();
const SAMPLE_NOTES = new Set(SAMPLES.map(sampleNote));
export const isSampleRecord = (note: string | undefined) => note !== undefined && SAMPLE_NOTES.has(note);

export async function removeSampleRecords(): Promise<number> {
  const samples = await db.sessions.filter((s) => isSampleRecord(s.note)).toArray();
  for (const s of samples) await deleteRecord(s.id!);
  return samples.length;
}

export function countSampleRecords() {
  return db.sessions.filter((s) => isSampleRecord(s.note)).count();
}
