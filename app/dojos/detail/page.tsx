"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { type Dojo, mapLinks } from "@/lib/dojos";
import { DOJOS } from "@/lib/dojoData";
import { FavoriteButton } from "@/components/FavoriteButton";
import { PageShell } from "@/components/PageShell";
import { TagList } from "@/components/dojos/DojoCard";
import { Button } from "@/components/ui/button";

function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-3 border-b py-3 text-sm last:border-0">
      <dt className="w-16 shrink-0 text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words">{children}</dd>
    </div>
  );
}

const externalLink = { target: "_blank", rel: "noopener noreferrer" } as const;
// 글자 링크도 손가락으로 누르기 쉽게 높이 40px (줄 높이는 음수 여백으로 유지).
const ROW_LINK = "-my-2.5 inline-flex min-h-10 items-center underline";

function DojoDetail({ dojo }: { dojo: Dojo }) {
  const maps = mapLinks(dojo);
  return (
    <PageShell title={dojo.name}>
      <div className="-mt-2 mb-2 flex items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{dojo.region} {dojo.district}</p>
        <FavoriteButton kind="favoriteDojos" value={dojo.id} label={dojo.name} />
      </div>
      <TagList tags={dojo.tags} />
      <dl className="my-4">
        <InfoRow label="주소">{dojo.address ?? "확인 필요"}</InfoRow>
        {dojo.affiliation && <InfoRow label="계열">{dojo.affiliation}</InfoRow>}
        {dojo.hours && <InfoRow label="수업 시간">{dojo.hours}</InfoRow>}
        {dojo.fee && <InfoRow label="수강료">{dojo.fee}</InfoRow>}
        {dojo.phone && <InfoRow label="전화"><a className={ROW_LINK} href={`tel:${dojo.phone}`}>{dojo.phone}</a></InfoRow>}
        {dojo.website && <InfoRow label="홈페이지"><a className={ROW_LINK} href={dojo.website} {...externalLink}>바로가기</a></InfoRow>}
        {dojo.instagram && <InfoRow label="인스타"><a className={ROW_LINK} href={`https://www.instagram.com/${dojo.instagram}/`} {...externalLink}>@{dojo.instagram}</a></InfoRow>}
      </dl>
      <div className="grid grid-cols-2 gap-2">
        <Button asChild variant="outline"><a href={maps.naver} {...externalLink}>네이버 지도</a></Button>
        <Button asChild variant="outline"><a href={maps.kakao} {...externalLink}>카카오맵</a></Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">지도 버튼을 누르면 지도 앱으로 넘어갑니다. 매트노트는 그 전까지 지도 회사와 아무것도 주고받지 않습니다.</p>
      <p className="mt-6 text-xs text-muted-foreground">
        정보 최종 확인일 {dojo.verifiedAt} · 표시되지 않은 항목은 아직 확인하지 못한 것입니다. 방문 전 도장에 수업 시간과 수강료를 확인하세요.
      </p>
      <Button asChild variant="ghost" className="mt-4 w-full"><Link href="/dojos/">← 목록으로</Link></Button>
    </PageShell>
  );
}

function DojoDetailByQuery() {
  const id = useSearchParams().get("id");
  const dojo = DOJOS.find((d) => d.id === id);
  if (!dojo) {
    return (
      <PageShell title="도장 정보">
        <p className="mb-4 text-muted-foreground">도장 정보를 찾을 수 없습니다.</p>
        <Button asChild variant="outline"><Link href="/dojos/">목록으로</Link></Button>
      </PageShell>
    );
  }
  return <DojoDetail dojo={dojo} />;
}

export default function DojoDetailPage() {
  return <Suspense><DojoDetailByQuery /></Suspense>;
}
