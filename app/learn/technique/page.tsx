"use client";

import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import type { TechniqueGuide } from "@/lib/techniqueGuide";
import { hasGuide, useGuide } from "@/lib/guideFile";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";
import { siblingTechniques } from "@/lib/techniques";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PageShell } from "@/components/PageShell";
import { PositionCard } from "@/components/learn/PositionCard";
import { MyTechniqueStats, loadStats, type TechniqueStats } from "@/components/learn/MyTechniqueStats";
import { TechniqueNote } from "@/components/learn/TechniqueNote";
import { useLiveQuery } from "dexie-react-hooks";
import { RENAMED_TECHNIQUES, db } from "@/lib/db";
import { TermsBox } from "@/components/learn/TermsBox";
import { extractLinks } from "@/lib/links";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-5">
      <h2 className="mb-2 text-base font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Badges({ guide }: { guide: TechniqueGuide }) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5 text-xs">
      {[guide.position, guide.type, `${guide.level} 추천`, guide.gi === "둘 다" ? "도복·노기" : guide.gi].map((b) => (
        <span key={b} className="rounded-full border px-2.5 py-1 text-muted-foreground">{b}</span>
      ))}
    </div>
  );
}

function Steps({ steps }: { steps: string[] }) {
  return (
    <ol className="space-y-3">
      {steps.map((s, i) => (
        <li key={i} className="flex gap-3">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-sm font-bold text-background">{i + 1}</span>
          <span className="pt-0.5 leading-relaxed">{s}</span>
        </li>
      ))}
    </ol>
  );
}

function Bullets({ items }: { items: string[] }) {
  return <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

function RelatedLinks({ names }: { names: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {names.map((n) => hasGuide(n)
        ? <Link key={n} href={techniqueHref(n)} className="flex min-h-11 items-center rounded-full border px-3 text-sm underline-offset-2 hover:underline">{n} →</Link>
        : <span key={n} className="rounded-full border px-3 py-2 text-sm text-muted-foreground">{n}</span>)}
    </div>
  );
}

function Sources({ urls }: { urls: string[] }) {
  return (
    <Section title="참고 자료">
      <ul className="text-xs text-muted-foreground">
        {urls.map((u) => <li key={u} className="break-all"><a href={u} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center py-1 underline">{u}</a></li>)}
      </ul>
      <p className="mt-3 text-xs text-muted-foreground">공개 자료를 참고해 쉬운 말로 다시 정리한 글이에요. 처음 연습할 때는 관장님·코치 지도 아래 천천히, 상대가 탭하면 즉시 풀어 주세요.</p>
    </Section>
  );
}

const KEY_IMAGE_WIDTH = 960;
const KEY_IMAGE_HEIGHT = 640;

// 기술의 결정적 순간(마무리·넘기는 순간 등) 그림. 앱에 함께 들어가며 외부에서 불러오지 않는다.
function KeyMoment({ guide }: { guide: TechniqueGuide }) {
  return (
    <figure className="mb-4 overflow-hidden rounded-lg border">
      <Image src={`/techniques/${guide.image}.webp`} alt={`${guide.nameKo} 핵심 장면: 파란 도복이 나, 흰 도복이 상대`} width={KEY_IMAGE_WIDTH} height={KEY_IMAGE_HEIGHT} className="h-auto w-full bg-[#f1f3f6] dark:bg-muted" />
      <figcaption className="border-t px-3 py-2 text-xs text-muted-foreground">핵심 장면 · 파란 도복 = 나</figcaption>
    </figure>
  );
}

// 같은 포지션의 앞뒤 기술로 넘어가며 이어서 공부할 수 있게 한다.
function PrevNext({ guide }: { guide: TechniqueGuide }) {
  const { prev, next } = siblingTechniques(TECHNIQUE_INDEX, guide.nameKo);
  if (!prev && !next) return null;
  const cell = "flex min-h-14 flex-col justify-center rounded-lg border px-3 py-2 active:bg-muted";
  return (
    <nav aria-label={`${guide.position} 기술 이어 보기`} className="mt-6 grid grid-cols-2 gap-2">
      {prev ? <Link href={techniqueHref(prev.nameKo)} className={cell}><span className="text-xs text-muted-foreground">‹ 이전 {guide.position}</span><span className="truncate text-sm font-medium">{prev.nameKo}</span></Link> : <span />}
      {next ? <Link href={techniqueHref(next.nameKo)} className={`${cell} text-right`}><span className="text-xs text-muted-foreground">다음 {guide.position}&nbsp;›</span><span className="truncate text-sm font-medium">{next.nameKo}</span></Link> : <span />}
    </nav>
  );
}

// 설명 바로 아래 "내 메모": 복습하러 왔을 때 내가 적은 디테일·영상부터 보이게 한다. 고치기는 아래 메모 칸에서.
function MemoPeek({ text }: { text: string }) {
  if (!text) {
    return <a href="#my-note" className="-ml-1 mb-3 flex min-h-11 items-center px-1 text-sm font-medium underline-offset-2 hover:underline">✎ 내 메모 쓰기 (관장님 팁·영상 주소) ↓</a>;
  }
  const links = extractLinks(text);
  return (
    <section aria-label="내 메모" className="mb-4 space-y-2 rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950/40">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-semibold">내 메모</h2>
        <a href="#my-note" className="-my-2 flex min-h-11 items-center text-sm text-muted-foreground underline-offset-2 hover:underline">고치기 ↓</a>
      </div>
      <p className="line-clamp-4 whitespace-pre-line text-sm">{text}</p>
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {links.map((l) => <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-full border bg-background px-3 text-sm">▶ {l.label}</a></li>)}
        </ul>
      )}
    </section>
  );
}

function GuideView({ guide, noteText, stats }: { guide: TechniqueGuide; noteText: string; stats: TechniqueStats }) {
  return (
    <PageShell title={guide.nameKo}>
      <div className="-mt-4 mb-2 flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{guide.nameEn}</p>
        <FavoriteButton kind="favoriteTechniques" value={guide.nameKo} label={guide.nameKo} />
      </div>
      <Badges guide={guide} />
      <p className="mb-4 leading-relaxed">{guide.summary}</p>
      <MemoPeek text={noteText} />
      {guide.image && <KeyMoment guide={guide} />}
      <PositionCard position={guide.startPosition} />
      <Link href={`/record/?technique=${encodeURIComponent(guide.nameKo)}`} className="mt-3 flex min-h-12 items-center justify-center rounded-lg bg-foreground text-sm font-semibold text-background active:opacity-80">
        + 오늘 이 기술 수련 기록하기
      </Link>
      <MyTechniqueStats stats={stats} />
      <Section title="순서대로 따라 하기"><Steps steps={guide.steps} /></Section>
      <Section title="핵심 포인트"><Bullets items={guide.keyPoints} /></Section>
      <Section title="자주 하는 실수"><Bullets items={guide.mistakes} /></Section>
      <TermsBox text={[guide.summary, ...guide.steps, ...guide.keyPoints, ...guide.mistakes].join(" ")} ownName={guide.nameKo} />
      <TechniqueNote nameKo={guide.nameKo} />
      {guide.related.length > 0 && <Section title="이어서 배울 기술"><RelatedLinks names={guide.related} /></Section>}
      <PrevNext guide={guide} />
      <div className="pb-6"><Sources urls={guide.sources} /></div>
    </PageShell>
  );
}

function TechniqueContent() {
  const rawName = useSearchParams().get("name") ?? "";
  const name = RENAMED_TECHNIQUES[rawName] ?? rawName; // 이름을 바꾸기 전에 저장해 둔 주소도 열리게
  const state = useGuide(name);
  // 메모도 교본과 함께 읽은 뒤 그린다 — 메모가 늦게 끼어들어 그림·설명이 밀리지 않게.
  const note = useLiveQuery(async () => ({ name, text: (await db.techniqueNotes.get(name).catch(() => undefined))?.text ?? "", stats: await loadStats(name).catch(() => null) }), [name]); // 통계를 못 읽어도 교본은 보여 준다
  const noteReady = note !== undefined && note.name === name;
  if (state.status === "ready" && noteReady) return <GuideView guide={state.guide} noteText={note.text} stats={note.stats} />;
  if (state.status === "loading" || state.status === "ready") return <PageShell title={name}><p className="loading-delayed text-muted-foreground" data-loading>불러오는 중…</p></PageShell>;
  if (state.status === "failed") {
    return (
      <PageShell title={name}>
        <p className="text-sm text-muted-foreground">교본을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 열어 주세요. (한 번 연 기술은 다음부터 오프라인에서도 열려요)</p>
        <Link href="/learn/" className="-ml-1 mt-3 flex min-h-11 items-center px-1 font-medium underline-offset-2 hover:underline">기술 사전으로 돌아가기&nbsp;›</Link>
      </PageShell>
    );
  }
  return (
    <PageShell title={name || "기술"}>
      <p className="text-sm text-muted-foreground">이 기술은 아직 설명이 없어요. 직접 추가한 기술이면 기록 화면에서만 쓰여요.</p>
      <Link href="/learn/" className="-ml-1 mt-3 flex min-h-11 items-center px-1 font-medium underline-offset-2 hover:underline">기술 사전으로 돌아가기&nbsp;›</Link>
    </PageShell>
  );
}

export default function TechniquePage() {
  return <Suspense><TechniqueContent /></Suspense>;
}
