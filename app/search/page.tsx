"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { matchesText, normalizeForSearch } from "@/lib/hangul";
import { rankByMatch } from "@/lib/search";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { COMPETITIONS } from "@/lib/competitionData";
import { formatDateRange, upcomingCompetitions } from "@/lib/competitions";
import { SESSION_TYPE_LABELS } from "@/lib/constants";
import { koreanDate, localIsoDate } from "@/lib/date";
import { GLOSSARY } from "@/lib/glossary";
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
type Mine = Awaited<ReturnType<typeof loadMine>>;

// 처음엔 8개만 보이고, 더 있으면 "모두 보기"로 펼친다.
function Group<T>({ title, items, render }: { title: string; items: T[]; render: (item: T) => React.ReactNode }) {
  const [all, setAll] = useState(false);
  if (items.length === 0) return null;
  const shown = all ? items : items.slice(0, LIMIT);
  return (
    <section className="space-y-1">
      <h2 className="text-sm font-semibold text-muted-foreground">{title} · {items.length}</h2>
      <ul className="divide-y rounded-lg border">{shown.map(render)}</ul>
      {items.length > LIMIT && (
        <button type="button" onClick={() => setAll((v) => !v)} className="flex min-h-11 w-full items-center justify-center text-sm font-medium text-muted-foreground">
          {all ? "접기" : `${items.length - LIMIT}개 더 보기`}
        </button>
      )}
    </section>
  );
}

// 기록은 메모·기술 이름뿐 아니라 유형(오픈매트)·날짜(11월 17일)로도 찾는다.
function sessionText(s: Mine["sessions"][number], names: Mine["names"]) {
  return [s.note ?? "", SESSION_TYPE_LABELS[s.type], koreanDate(s.date), ...s.techniqueIds.map((id) => names.get(id) ?? "")];
}

function search(query: string, mine: Mine, today: string) {
  return {
    // "스윕이 뭐지?"처럼 낯선 말을 찾는 흰띠가 많다 — 기술 목록보다 뜻을 먼저 보여 준다.
    terms: GLOSSARY.filter((t) => [t.term, ...(t.aliases ?? [])].some((w) => matchesText(w, query))),
    techniques: rankByMatch(TECHNIQUE_INDEX, (t) => [t.nameKo, t.nameEn], query),
    competitions: upcomingCompetitions(COMPETITIONS, today).filter((c) =>
      [c.name, c.city, c.venue, c.organizer, c.format, c.divisions].some((f) => !!f && matchesText(f, query))),
    notes: mine.notes.filter((n) => matchesText(n.nameKo, query) || matchesText(n.text, query)),
    sessions: mine.sessions.filter((s) => sessionText(s, mine.names).some((f) => matchesText(f, query))),
  };
}

function Results({ query }: { query: string }) {
  const mine = useLiveQuery(loadMine);
  if (!mine) return <div className="min-h-40" />;
  const r = search(query, mine, localIsoDate());
  if (r.terms.length + r.techniques.length + r.competitions.length + r.notes.length + r.sessions.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        <p>&lsquo;{query}&rsquo;에 맞는 기술·대회·기록이 없어요. 한 단어로 짧게, 또는 초성(ㅇㅂ)으로도 찾아보세요.</p>
        <Link href="/learn/terms/" className="mt-2 inline-flex min-h-11 items-center font-medium text-foreground">처음 듣는 말은 용어 풀이에서 ›</Link>
      </div>
    );
  }
  return (
    <div className="space-y-5">
      <Group title="용어 뜻" items={r.terms} render={(t) => (
        <li key={t.term}><Link href={`/learn/terms/#${encodeURIComponent(t.term)}`} className={ROW}><span className="font-medium">{t.term}&nbsp;›</span><span className="text-sm text-muted-foreground">{t.meaning}</span></Link></li>
      )} />
      <Group title="기술 교본" items={r.techniques} render={(t) => (
        <li key={t.nameKo}><Link href={techniqueHref(t.nameKo)} className={ROW}><span>{t.nameKo}&nbsp;›</span><span className="text-xs text-muted-foreground">{[...new Set([t.position, t.type, t.level])].join(" · ")}</span></Link></li>
      )} />
      <Group title="내 기술 메모" items={r.notes} render={(n) => (
        <li key={n.nameKo}><Link href={techniqueHref(n.nameKo)} className={ROW}><span>{n.nameKo}&nbsp;›</span><span className="line-clamp-1 text-xs text-muted-foreground">{n.text}</span></Link></li>
      )} />
      <Group title="국내 대회" items={r.competitions} render={(c) => (
        <li key={c.id}><Link href={`/competitions/#${c.id}`} className={ROW}><span>{c.name}&nbsp;›</span><span className="text-xs text-muted-foreground">{formatDateRange(c)} · {c.city ?? "장소 확인 필요"}</span></Link></li>
      )} />
      <Group title="내 기록" items={r.sessions} render={(s) => (
        <li key={s.id}><Link href={`/record/?id=${s.id}`} className={ROW}>
          <span>{koreanDate(s.date)} · {SESSION_TYPE_LABELS[s.type]}&nbsp;›</span>
          <span className="line-clamp-1 text-xs text-muted-foreground">{[...s.techniqueIds.map((id) => mine.names.get(id)).filter(Boolean), s.note].filter(Boolean).join(" · ")}</span>
        </Link></li>
      )} />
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
  // 기호만 친 경우("(", "·")는 비교할 글자가 없어 모든 항목이 맞아 버리므로 결과 대신 안내를 보여 준다
  const searchable = normalizeForSearch(q).length > 0;
  return (
    <PageShell title="검색">
      <Input type="search" name="q" autoFocus enterKeyHint="search" aria-label="기술·대회·내 기록 검색" placeholder="예: 암바, ㅇㅂ, 서울"
        value={query} onChange={(e) => { setQuery(e.target.value); updateUrl(e.target.value.trim()); }} className="mb-5" />
      {q && !searchable && <p className="py-8 text-center text-sm text-muted-foreground">글자나 숫자로 검색해 주세요.</p>}
      {searchable ? <Results query={q} /> : !q && <p className="text-sm text-muted-foreground">기술 교본, 국내 대회, 내 기술 메모, 내 기록을 한 번에 찾아요. 초성(ㅇㅂ → 암바)으로도 찾을 수 있어요. 검색은 이 폰 안에서만 해요.</p>}
      <div className="pb-6" />
    </PageShell>
  );
}
