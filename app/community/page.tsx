import { COMMUNITY_CHECKED_AT, COMMUNITY_GROUPS, type CommunityLink } from "@/lib/community";
import { PageShell } from "@/components/PageShell";

function LinkRow({ link }: { link: CommunityLink }) {
  return (
    <li>
      <a href={link.url} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center justify-between gap-2 px-3 py-2.5 active:bg-muted">
        <span className="min-w-0">
          <span className="block font-medium">{link.name}</span>
          <span className="block text-sm text-muted-foreground">{link.description}</span>
          {link.note && <span className="block text-xs text-muted-foreground">{link.note}</span>}
        </span>
        <span aria-hidden className="shrink-0 text-muted-foreground">↗</span>
      </a>
    </li>
  );
}

// 바깥 사이트 링크 모음. 누를 때만 그 사이트로 넘어가고, 그 전에는 어떤 요청도 보내지 않는다.
export default function CommunityPage() {
  return (
    <PageShell title="커뮤니티">
      <p className="text-muted-foreground">다른 수련자들과 이야기하거나 도장·대회 정보를 찾을 수 있는 곳이에요. 누르면 해당 사이트가 새 창으로 열려요.</p>
      {COMMUNITY_GROUPS.map((group) => (
        <section key={group.title} className="mt-6">
          <h2 className="mb-2 font-bold">{group.title}</h2>
          {group.description && <p className="-mt-1 mb-2 text-sm text-muted-foreground">{group.description}</p>}
          <ul className="divide-y rounded-lg border">
            {group.links.map((link) => <LinkRow key={link.url} link={link} />)}
          </ul>
        </section>
      ))}
      <p className="mt-6 pb-6 text-xs text-muted-foreground">매트노트가 운영하는 곳이 아니에요. {COMMUNITY_CHECKED_AT}에 열리는지 확인했어요.</p>
    </PageShell>
  );
}
