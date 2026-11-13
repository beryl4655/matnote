import Image from "next/image";
import Link from "next/link";
import type { Belt } from "@/lib/db";
import { type Competition, daysBetween, dDayLabel, deadlineLabel, formatDateRange, homeCompetitions } from "@/lib/competitions";
import { COMPETITIONS } from "@/lib/competitionData";
import { pickDailyTechnique } from "@/lib/techniques";
import { TECHNIQUE_INDEX, techniqueHref } from "@/lib/techniqueIndex";

const UPCOMING_ON_HOME = 2;
const DEADLINE_SOON_DAYS = 7;

// 접수 마감이 일주일 안이면 굵게 강조한다 (이미 마감됐으면 흐리게).
function Deadline({ c, today }: { c: Competition; today: string }) {
  const label = deadlineLabel(c, today);
  if (!label || !c.registrationDeadline) return null;
  const days = daysBetween(today, c.registrationDeadline);
  const soon = days >= 0 && days <= DEADLINE_SOON_DAYS;
  return <span className={soon ? "block text-xs font-semibold text-amber-800 dark:text-amber-300" : "block text-xs text-muted-foreground"}>{label}</span>;
}
const THUMB_WIDTH = 960;
const THUMB_HEIGHT = 640;

function CardTitleRow({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-1 flex items-center justify-between">
      <h2 className="font-semibold">{title}</h2>
      <Link href={href} className="-mr-2 flex min-h-10 items-center px-2 text-sm text-muted-foreground">{more} ›</Link>
    </div>
  );
}

// 하루에 하나, 내 벨트에 맞는 기술을 그림과 함께 보여 준다.
export function DailyTechniqueCard({ belt, today }: { belt: Belt; today: string }) {
  const t = pickDailyTechnique(TECHNIQUE_INDEX, today, belt);
  if (!t) return null;
  return (
    <section className="mb-4 rounded-xl border p-4">
      <CardTitleRow title="오늘의 기술" href="/learn/" more="기술 사전" />
      <Link href={techniqueHref(t.nameKo)} className="block overflow-hidden rounded-lg border active:opacity-80">
        <Image src={`/techniques/${t.image}.webp`} alt={`${t.nameKo} 핵심 장면`} width={THUMB_WIDTH} height={THUMB_HEIGHT} className="h-auto w-full bg-white" />
        <div className="flex items-center justify-between gap-2 px-3 py-2">
          <span className="min-w-0">
            <span className="block font-medium">{t.nameKo}</span>
            <span className="block text-xs text-muted-foreground">{t.position} · {t.type} · {t.level}</span>
          </span>
          <span className="shrink-0 text-sm text-muted-foreground">배우기 ›</span>
        </div>
      </Link>
    </section>
  );
}

export function UpcomingCompetitionsCard({ today, starredIds = [] }: { today: string; starredIds?: string[] }) {
  const { starred, items: next } = homeCompetitions(COMPETITIONS, today, starredIds, UPCOMING_ON_HOME);
  if (next.length === 0) return null;
  return (
    <section className="mb-4 rounded-xl border p-4">
      <CardTitleRow title={starred ? "★ 내 관심 대회" : "다가오는 대회"} href="/competitions/" more="전체 일정" />
      <ul className="divide-y">
        {next.map((c) => (
          <li key={c.id}>
            <Link href="/competitions/" className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="block truncate font-medium">{c.name}</span>
                <span className="block text-xs text-muted-foreground">{formatDateRange(c)}{c.city ? ` · ${c.city}` : ""}</span>
                <Deadline c={c} today={today} />
              </span>
              <span className="shrink-0 text-sm font-semibold">{dDayLabel(c, today)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const EXPLORE_LINKS = [
  { href: "/dojos/", title: "도장 찾기", desc: "전국 도장을 내 주변 가까운 순으로" },
  { href: "/learn/?tab=positions", title: "자세별로 배우기", desc: "지금 자세에서 쓸 수 있는 기술 보기" },
  { href: "/competitions/", title: "대회 일정", desc: "국내 대회 날짜·접수 마감 확인" },
];

// 기록이 하나도 없는 처음 사용자에게 앱으로 할 수 있는 일을 보여 준다.
export function ExploreCard() {
  return (
    <section className="mb-4 rounded-xl border p-4">
      <h2 className="mb-1 font-semibold">매트노트 둘러보기</h2>
      <p className="mb-2 text-sm text-muted-foreground">수련 기록 말고도 이런 걸 할 수 있어요.</p>
      <ul className="divide-y">
        {EXPLORE_LINKS.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex min-h-14 items-center justify-between gap-3 py-2">
              <span>
                <span className="block font-medium">{l.title}</span>
                <span className="block text-xs text-muted-foreground">{l.desc}</span>
              </span>
              <span className="text-muted-foreground">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
