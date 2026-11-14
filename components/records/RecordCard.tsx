"use client";

import { useState } from "react";
import Link from "next/link";
import type { SparringEvent, TrainingSession } from "@/lib/db";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

// 교본이 있는 기술은 눌러서 설명으로 간다. 직접 추가한 기술은 글자만 보여 준다.
const GUIDE_NAMES = new Set(TECHNIQUE_INDEX.map((t) => t.nameKo));

const LONG_NOTE_LENGTH = 60;

// 긴 메모는 두 줄만 보이고, 눌러서 전체를 펼친다.
function Note({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG_NOTE_LENGTH || text.includes("\n");
  if (!long) return <p className="whitespace-pre-wrap text-sm text-muted-foreground">{text}</p>;
  return (
    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className="block w-full text-left text-sm text-muted-foreground">
      <span className={open ? "whitespace-pre-wrap" : "line-clamp-2"}>{text}</span>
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
        <p className="font-medium">
          {session.date} · {SESSION_TYPE_LABELS[session.type]} · {session.durationMin}분
        </p>
        {names.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {names.map((name, i) =>
              GUIDE_NAMES.has(name)
                ? <Link key={`${name}-${i}`} href={techniqueHref(name)} className="flex min-h-10 items-center rounded-full border px-3 text-sm active:bg-muted">{name} ›</Link>
                : <span key={`${name}-${i}`} className="rounded-full border px-2.5 py-1 text-sm text-muted-foreground">{name}</span>,
            )}
          </div>
        )}
        {events.length > 0 && (
          <p className="text-sm text-muted-foreground">스파링 성공 {tapped} · 허용 {events.length - tapped}</p>
        )}
        {session.note && <Note text={session.note} />}
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/record/?id=${session.id}`}>수정</Link></Button>
          <Button size="sm" variant="ghost" onClick={() => onDelete(session.id!)}>삭제</Button>
        </div>
      </CardContent>
    </Card>
  );
}
