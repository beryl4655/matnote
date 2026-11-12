import Link from "next/link";
import { type Dojo, type Position, dojoDistance, formatDistance } from "@/lib/dojos";
import { Card, CardContent } from "@/components/ui/card";

export function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul className="flex flex-wrap gap-1">
      {tags.map((t) => <li key={t} className="rounded-full bg-muted px-2 py-0.5 text-xs">{t}</li>)}
    </ul>
  );
}

export function DojoCard({ dojo, from }: { dojo: Dojo; from: Position | null }) {
  const km = from && dojoDistance(from, dojo);
  return (
    <Link href={`/dojos/detail/?id=${dojo.id}`} className="block">
      <Card className="py-4 transition-colors hover:bg-muted/50">
        <CardContent className="space-y-1.5 px-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-medium">{dojo.name}</p>
            {from && <span className="shrink-0 text-sm text-muted-foreground">{km === null ? "위치 미확인" : formatDistance(km)}</span>}
          </div>
          <p className="text-sm text-muted-foreground">
            {dojo.region} {dojo.district}{dojo.affiliation && ` · ${dojo.affiliation}`}
          </p>
          <TagList tags={dojo.tags} />
        </CardContent>
      </Card>
    </Link>
  );
}
