"use client";

import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { localIsoDate } from "@/lib/date";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const DAYS_PER_WEEK = 7;

function weekStartIso() {
  const start = new Date();
  start.setDate(start.getDate() - DAYS_PER_WEEK);
  return localIsoDate(start);
}

export default function HomePage() {
  const weekCount = useLiveQuery(() => db.sessions.where("date").aboveOrEqual(weekStartIso()).count());
  const techniqueCount = useLiveQuery(() => db.techniques.count());

  return (
    <PageShell title="매트노트">
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>최근 7일 수련</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold">{weekCount ?? "-"}회</p>
          <p className="text-sm text-muted-foreground">기술 사전 {techniqueCount ?? "-"}개</p>
        </CardContent>
      </Card>
      <Button asChild size="lg" className="w-full">
        <Link href="/record/">+ 기록하기</Link>
      </Button>
    </PageShell>
  );
}
