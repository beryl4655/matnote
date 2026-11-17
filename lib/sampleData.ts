import { db } from "@/lib/db";
import { shiftDays } from "@/lib/insights";
import { localIsoDate } from "@/lib/date";
import { deleteRecord, saveRecord } from "@/lib/recordStore";
import type { RecordInput, SparringInput } from "@/lib/record";
import type { TrainingSession } from "@/lib/db";

// 화면 확인용 예시 기록 (설정 화면 주소 끝에 #demo 를 붙였을 때만 버튼이 보인다).
// 메모 앞 표시는 화면에서 예시임을 알아보기 위한 것이고, 지울 대상은 아래 저장 목록으로만 정한다.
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

// 지울 때 진짜 기록을 절대 건드리지 않도록, 넣은 예시의 번호와 내용(날짜·유형·시간·기술·메모)을 이 폰에 적어 둔다.
// 지울 때는 그 목록에 있고 내용이 하나도 안 바뀐 기록만 지운다 — 직접 쓴 기록은 목록에 없고, 고친 예시는 남긴다.
// 키 이름은 "matnote."으로 시작해야 설정의 "데이터 모두 지우기"가 함께 지운다.
const STORE_KEY = "matnote.sampleRecords";
type Fingerprint = Pick<TrainingSession, "id" | "date" | "type" | "durationMin" | "techniqueIds" | "note"> & { sparring: string[] };

// 기록과 연결된 스파링까지 비교한다 — 기록을 지우면 스파링도 함께 지워지므로 스파링이 달라졌다면 남겨야 한다.
async function fingerprint(s: TrainingSession): Promise<string> {
  const events = await db.sparringEvents.where("sessionId").equals(s.id!).sortBy("roundNo");
  const sparring = events.map((e) => `${e.roundNo}/${e.partnerBelt}/${e.result}/${e.techniqueId}`);
  return JSON.stringify({ id: s.id, date: s.date, type: s.type, durationMin: s.durationMin, techniqueIds: s.techniqueIds, note: s.note, sparring } satisfies Fingerprint);
}

// 백업 복원은 기록 번호를 다시 쓰므로, 복원 뒤에는 목록을 비워 복원한 기록을 모두 진짜 기록으로 본다.
export function forgetSampleRecords() {
  writeStored([]);
}

function readStored(): string[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeStored(list: string[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list));
  } catch {
    // 저장이 안 되면 목록이 비어 아무것도 지우지 않는다 (안전한 쪽).
  }
}

const sampleNote = (s: Sample) => `${SAMPLE_NOTE_PREFIX} ${s.note}`.trim();

export async function addSampleRecords(): Promise<number> {
  const techniques = await db.techniques.toArray();
  const idOf = (name: string) => techniques.find((t) => t.nameKo === name)?.id ?? 0;
  const today = localIsoDate();
  const added: string[] = [];
  for (const s of SAMPLES) {
    const sparring = (s.sparring ?? []).map(([partnerBelt, result, tech], i) => ({ roundNo: i + 1, partnerBelt, result, techniqueId: idOf(tech) }));
    const id = await saveRecord({
      date: shiftDays(today, -s.daysAgo), type: s.type, durationMin: s.min,
      techniqueIds: s.techniques.map(idOf).filter(Boolean),
      note: sampleNote(s),
      sparring: sparring.filter((e) => e.techniqueId),
    });
    const saved = await db.sessions.get(id);
    if (saved) added.push(await fingerprint(saved));
  }
  writeStored([...readStored(), ...added]);
  return added.length;
}

// 목록에 있고 지금 내용이 넣었을 때와 똑같은 기록만 돌려준다.
async function untouchedSamples(): Promise<TrainingSession[]> {
  const stored = new Set(readStored());
  const idOf = (f: string) => { try { return (JSON.parse(f) as Fingerprint).id; } catch { return undefined; } };
  const ids = [...stored].map(idOf).filter((id): id is number => typeof id === "number");
  const rows = (await db.sessions.bulkGet(ids)).filter((r): r is TrainingSession => !!r);
  const prints = await Promise.all(rows.map(fingerprint));
  return rows.filter((_, i) => stored.has(prints[i]));
}

export async function removeSampleRecords(): Promise<number> {
  const samples = await untouchedSamples();
  for (const s of samples) await deleteRecord(s.id!);
  writeStored([]); // 남은 것(고친 예시)은 이제 진짜 기록으로 본다
  return samples.length;
}

export async function countSampleRecords(): Promise<number> {
  return (await untouchedSamples()).length;
}
