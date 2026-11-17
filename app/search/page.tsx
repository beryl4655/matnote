"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { matchesText } from "@/lib/hangul";
import { matchesTechnique } from "@/lib/techniques";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { COMPETITIONS } from "@/lib/competitionData";
import { formatDateRange, upcomingCompetitions } from "@/lib/competitions";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { koreanDate, localIsoDate } from "@/lib/date";
import { PageShell } from "@/components/PageShell";
import { Input } from "@/components/ui/input";

// 흩어진 정보를 한 번에 찾는다: 기술 교본·국내 대회·내 기술 메모·내 기록. 검색은 폰 안에서만 하고 검색어를 어디로도 보내지 않는다.
const LIMIT = 8;
const ROW = "flex min-h-12 flex-col justify-center px-3 py-2 active:bg-muted";

// 내 기록·메모는 기기 안 저장소에서 한 번에 읽는다 (따로 읽으면 결과가 나눠 그려져 화면이 튄다).
async function loadMine() {
  const [sessions, techniques, notes] = await Promise.all([db.sessions.toArray(), db.techniques.toArray(), db.techniqueNotes.toArray()]);
  const names = new Map(techniques.map((t) => [t.id!, t.nameKo]));
  return { sessions: sessions.sort((a, b) => b.date.localeCompare(a.date)), names, notes };
}

function Group({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="space-y-1">
      <h2 className="text-sm font-semibold text-muted-foreground">{title} · {count}{count > LIMIT ? ` (처음 ${LIMIT}개)` : ""}</h2>
      <ul className="divide-y rounded-lg border">{children}</ul>
    </section>
  );
}

function Results({ query }: { query: string }) {
  const mine = useLiveQuery(loadMine);
  const today = localIsoDate();
  if (!mine) return <div className="min-h-40" />;

  const techniques = TECHNIQUE_INDEX.filter((t) => matchesTechnique(t, query));
  const competitions = upcomingCompetitions(COMPETITIONS, today).filter((c) => [c.name, c.city ?? "", c.organizer ?? ""].some((s) => matchesText(s, query)));
  const notes = mine.notes.filter((n) => matchesText(n.nameKo, query) || matchesText(n.text, query));
  const sessions = mine.sessions.filter((s) => matchesText(s.note ?? "", query) || s.techniqueIds.some((id) => matchesText(mine.names.get(id) ?? "", query)));
  const total = techniques.length + competitions.length + notes.length + sessions.length;

  if (total === 0) return <p className="py-8 text-center text-sm text-muted-foreground">&lsquo;{query}&rsquo;에 맞는 기술·대회·기록이 없어요.</p>;
  return (
    <div className="space-y-5">
      <Group title="기술 교본" count={techniques.length}>
        {techniques.slice(0, LIMIT).map((t) => (
          <li key={t.nameKo}><Link href={techniqueHref(t.nameKo)} className={ROW}><span>{t.nameKo} ›</span><span className="text-xs text-muted-foreground">{t.position} · {t.type} · {t.level}</span></Link></li>
        ))}
      </Group>
      <Group title="내 기술 메모" count={notes.length}>
        {notes.slice(0, LIMIT).map((n) => (
          <li key={n.nameKo}><Link href={techniqueHref(n.nameKo)} className={ROW}><span>{n.nameKo} ›</span><span className="line-clamp-1 text-xs text-muted-foreground">{n.text}</span></Link></li>
        ))}
      </Group>
      <Group title="국내 대회" count={competitions.length}>
        {competitions.slice(0, LIMIT).map((c) => (
          <li key={c.id}><Link href={`/competitions/#${c.id}`} className={ROW}><span>{c.name} ›</span><span className="text-xs text-muted-foreground">{formatDateRange(c)} · {c.city ?? "장소 확인 필요"}</span></Link></li>
        ))}
      </Group>
      <Group title="내 기록" count={sessions.length}>
        {sessions.slice(0, LIMIT).map((s) => (
          <li key={s.id}><Link href={`/record/?id=${s.id}`} className={ROW}>
            <span>{koreanDate(s.date)} · {SESSION_TYPE_LABELS[s.type]} ›</span>
            <span className="line-clamp-1 text-xs text-muted-foreground">{[...s.techniqueIds.map((id) => mine.names.get(id)).filter(Boolean), s.note].filter(Boolean).join(" · ")}</span>
          </Link></li>
        ))}
      </Group>
    </div>
  );
}

// 결과를 눌렀다가 뒤로 와도 검색어가 남도록 주소의 # 뒤(#q=)에 둔다.
// ?q=로 두면 새로고침할 때 검색어가 사이트 서버로 전달되지만, # 뒤는 브라우저가 서버로 보내지 않는다.
const HASH_KEY = "q";

function updateUrl(value: string) {
  const url = value ? `#${HASH_KEY}=${encodeURIComponent(value)}` : window.location.pathname;
  window.history.replaceState(window.history.state, "", url);
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  useEffect(() => {
    const saved = new URLSearchParams(window.location.hash.slice(1)).get(HASH_KEY);
    if (saved) setQuery(saved);
  }, []);
  const q = query.trim();
  return (
    <PageShell title="검색">
      <Input type="search" autoFocus enterKeyHint="search" aria-label="기술·대회·내 기록 검색" placeholder="기술·대회·내 기록·메모 검색 (예: 암바, ㅇㅂ, 서울)"
        value={query} onChange={(e) => { setQuery(e.target.value); updateUrl(e.target.value.trim()); }} className="mb-5" />
      {q ? <Results query={q} /> : <p className="text-sm text-muted-foreground">기술 교본, 국내 대회, 내 기술 메모, 내 기록을 한 번에 찾아요. 초성(ㅇㅂ → 암바)으로도 찾을 수 있어요. 검색은 이 폰 안에서만 해요.</p>}
      <div className="pb-6" />
    </PageShell>
  );
}
