"use client";

import { useState } from "react";
import Link from "next/link";
import type { SparringEvent, TrainingSession } from "@/lib/db";
import { SATISFACTION_MAX, SESSION_TYPE_LABELS } from "@/lib/constants";
import { koreanDate } from "@/lib/date";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { Card, CardContent } from "@/components/ui/card";

// 교본이 있는 기술은 눌러서 설명으로 간다. 직접 추가한 기술은 글자만 보여 준다.
const GUIDE_NAMES = new Set(TECHNIQUE_INDEX.map((t) => t.nameKo));

const LONG_NOTE_LENGTH = 80;
const NOTE_PREVIEW_LINES = 3;

// 긴 메모는 세 줄만 보이고, 눌러서 전체를 펼친다. 접혀 있어도 줄바꿈은 지킨다 (3줄 틀이 한 줄로 붙지 않게).
function Note({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG_NOTE_LENGTH || text.split("\n").length > NOTE_PREVIEW_LINES;
  if (!long) return <p className="whitespace-pre-line text-sm text-muted-foreground">{text}</p>;
  return (
    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="block w-full text-left text-sm text-muted-foreground">
      <span className={open ? "whitespace-pre-wrap" : "line-clamp-3 whitespace-pre-line"}>{text}</span>
      <span className="mt-0.5 flex min-h-8 items-center font-medium text-foreground">{open ? "접기 ▲" : "더 보기 ▼"}</span>
    </button>
  );
}

interface RecordCardProps {
  session: TrainingSession;
  events: SparringEvent[];
  techniqueNames: Map<number, string>;
  onDelete: (id: number) => void;
}

export function RecordCard({ session, events, techniqueNames, onDelete }: RecordCardProps) {
  const tapped = events.filter((e) => e.result === "tapped").length;
  const names = session.techniqueIds.map((id) => techniqueNames.get(id) ?? "삭제된 기술");

  return (
    <Card>
      <CardContent className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <p className="pt-2 font-medium">
            {koreanDate(session.date)} · {SESSION_TYPE_LABELS[session.type]} · {session.durationMin}분{session.satisfaction ? ` · 만족 ${session.satisfaction}/${SATISFACTION_MAX}` : ""}
          </p>
          {/* 수정은 자주, 삭제는 드물게: 작은 글자 버튼 두 개를 제목 줄 오른쪽에 둬 카드마다 버튼 줄이 생기지 않게 한다 */}
          <div className="-mr-2 flex shrink-0">
            <Link href={`/record/?id=${session.id}`} className="flex min-h-11 items-center px-2 text-sm font-medium underline-offset-2 hover:underline">수정</Link>
            <button type="button" onClick={() => onDelete(session.id!)} className="flex min-h-11 items-center px-2 text-sm text-muted-foreground">삭제</button>
          </div>
        </div>
        {names.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {names.map((name, i) =>
              GUIDE_NAMES.has(name)
                ? <Link key={`${name}-${i}`} href={techniqueHref(name)} className="flex min-h-11 items-center rounded-full border px-3 text-sm active:bg-muted">{name}&nbsp;›</Link>
                : <span key={`${name}-${i}`} className="flex min-h-11 items-center rounded-full border px-3 text-sm text-muted-foreground">{name}</span>,
            )}
          </div>
        )}
        {events.length > 0 && (
          <p className="text-sm text-muted-foreground">스파링 성공 {tapped} · 허용 {events.length - tapped}</p>
        )}
        {session.note && <Note text={session.note} />}
      </CardContent>
    </Card>
  );
}
