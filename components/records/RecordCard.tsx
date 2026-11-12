import Link from "next/link";
import type { SparringEvent, TrainingSession } from "@/lib/db";
import { SESSION_TYPE_LABELS } from "@/lib/record";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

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
        {names.length > 0 && <p className="text-sm">{names.join(", ")}</p>}
        {events.length > 0 && (
          <p className="text-sm text-muted-foreground">스파링 성공 {tapped} · 허용 {events.length - tapped}</p>
        )}
        {session.note && <p className="line-clamp-2 text-sm text-muted-foreground">{session.note}</p>}
        <div className="flex justify-end gap-2">
          <Button asChild size="sm" variant="outline"><Link href={`/record/?id=${session.id}`}>수정</Link></Button>
          <Button size="sm" variant="ghost" onClick={() => onDelete(session.id!)}>삭제</Button>
        </div>
      </CardContent>
    </Card>
  );
}
