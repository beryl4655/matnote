import Image from "next/image";
import Link from "next/link";
import { TECHNIQUE_INDEX } from "@/lib/techniqueIndex";
import { cn } from "@/lib/utils";
import { START_POSITIONS, type StartPosition } from "@/lib/techniqueGuide";

interface PositionDetail { me: string; opp: string; key: string }

// 막대 인형 그림은 자세가 부정확해 보여 교본 신뢰를 떨어뜨렸다. 정확한 그림을 확보하기 전까지는 몸 위치를 글로 정확히 보여 준다.
const DETAILS: Record<StartPosition, PositionDetail> = {
  standing: { me: "선 자세. 무릎을 살짝 굽히고 한 발을 앞에 둔다.", opp: "마주 보고 선 자세.", key: "서로 깃·소매(노기는 목·팔)를 잡고 거리를 다툰다." },
  "closed-guard": { me: "등을 대고 눕는다. 두 다리로 상대 허리를 감고 발목을 교차해 잠근다.", opp: "내 다리 사이에 무릎을 꿇고 앉아 있다.", key: "다리로 끌어당겨 상대 자세를 무너뜨리는 것이 모든 공격의 시작." },
  "open-guard": { me: "등을 대고 누워 발을 상대 엉덩이·팔·무릎에 댄다. 발목은 잠그지 않는다.", opp: "무릎을 꿇거나 반쯤 일어나 내 다리를 넘으려 한다.", key: "발과 손으로 거리를 조절하며 상대를 밀고 당긴다." },
  "butterfly-guard": { me: "엉덩이를 대고 앉는다. 두 발등을 상대 허벅지 안쪽에 건다.", opp: "내 앞에 무릎을 꿇고 앉아 있다.", key: "상체를 상대에게 붙이고(언더훅) 발등으로 들어 올린다." },
  "dlr-guard": { me: "등을 대고 눕는다. 한 다리를 상대 앞다리 바깥에서 감아 넣는다(데라히바 훅).", opp: "선 채로 내 다리를 넘으려 한다.", key: "상대 발목·소매를 잡고, 다른 발로 엉덩이나 무릎을 밀어 균형을 뺏는다." },
  "half-guard": { me: "등을 대거나 옆으로 눕는다. 두 다리로 상대 다리 하나만 감싼다.", opp: "내 위에서 가슴을 누르며 갇힌 다리를 빼려 한다.", key: "등이 바닥에 붙으면 불리하다. 옆으로 돌아 언더훅을 잡는다." },
  "guard-top": { me: "상대 다리 사이에서 무릎을 꿇거나 선다.", opp: "등을 대고 누워 다리로 나를 막는다(가드).", key: "상대 다리를 피하거나 눌러 옆으로 돌아 들어간다(패스)." },
  "side-control": { me: "상대 옆에서 가슴을 상대 가슴에 붙이고 엎드린다. 무릎은 바닥에 둔다.", opp: "등을 대고 누워 있다. 내 몸과 십자(+) 모양이 된다.", key: "한 팔은 상대 머리 쪽(크로스페이스), 다른 팔은 엉덩이 쪽을 막는다." },
  mount: { me: "상대 배 위에 올라타 앉는다. 두 무릎은 상대 몸 양옆 바닥에 둔다.", opp: "등을 대고 누워 있다.", key: "무게를 낮게 두고 손을 짚어 상대가 뒤집지(브릿지) 못하게 한다." },
  "knee-on-belly": { me: "한쪽 무릎(정강이)을 상대 배·가슴에 올리고, 반대 다리는 옆으로 펴서 버틴다.", opp: "등을 대고 누워 있다.", key: "상대가 움직이는 방향으로 무릎을 따라가며 압박한다." },
  "north-south": { me: "상대 머리 쪽에서 가슴을 맞대고 엎드린다. 내 머리는 상대 배 쪽을 향한다.", opp: "등을 대고 누워 있다. 서로 반대 방향이다.", key: "가슴 무게로 누르고, 양팔로 상대 팔이나 띠를 잡는다." },
  "back-control": { me: "상대 등 뒤에 가슴을 붙인다. 두 발(훅)을 상대 허벅지 안쪽에 건다.", opp: "내 앞에 앉거나 누워 등을 보이고 있다.", key: "한 팔은 어깨 위, 다른 팔은 겨드랑이 밑으로 넣어 맞잡는다(시트벨트)." },
  turtle: { me: "상대 옆이나 등 위에서 가슴을 붙여 누른다.", opp: "무릎과 팔꿈치를 모으고 엎드려 웅크린다(거북이).", key: "상대가 일어서거나 가드를 되찾기 전에 훅이나 그립을 잡는다." },
  "leg-entanglement": { me: "앉거나 누워 두 다리로 상대 다리 하나를 감싼다(애시가라미 등).", opp: "나와 다리가 얽힌 채 누워 있거나 앉아 있다.", key: "상대 무릎이 내 다리 사이에 갇혀야 상대가 빠져나가지 못한다." },
};

function Row({ label, text, accent }: { label: string; text: string; accent?: boolean }) {
  return (
    <div className="flex gap-3 py-2">
      <dt className={accent ? "w-10 shrink-0 font-semibold text-blue-600 dark:text-blue-400" : "w-10 shrink-0 font-semibold text-muted-foreground"}>{label}</dt>
      <dd className="leading-relaxed">{text}</dd>
    </div>
  );
}

// 앱에 함께 들어가는 그림(public/positions, 파란 도복 = 나). 외부에서 불러오지 않는다.
const IMAGE_WIDTH = 960;
const IMAGE_HEIGHT = 640;
export const positionImage = (position: StartPosition) => `/positions/${position}.webp`;

export const positionHref = (key: StartPosition) => `/learn/position/?key=${key}`;

export function PositionImage({ position, className }: { position: StartPosition; className?: string }) {
  const label = START_POSITIONS[position].label;
  return <Image src={positionImage(position)} alt={`${label} 자세 그림: 파란 도복이 나, 흰 도복이 상대`} width={IMAGE_WIDTH} height={IMAGE_HEIGHT} className={cn("h-auto w-full bg-[#f1f3f6] dark:bg-muted", className)} />;
}

export function PositionDetails({ position }: { position: StartPosition }) {
  const d = DETAILS[position];
  return (
    <dl className="mt-1 divide-y">
      <Row label="나" text={d.me} accent />
      <Row label="상대" text={d.opp} />
      <Row label="핵심" text={d.key} />
    </dl>
  );
}

// 기술 화면의 시작 자세 카드. 아래 줄로 같은 자세에서 할 수 있는 다른 기술(자세 화면)로 이어 본다.
export function PositionCard({ position }: { position: StartPosition }) {
  const label = START_POSITIONS[position].label;
  const count = TECHNIQUE_INDEX.filter((t) => t.startPosition === position).length;
  return (
    <section className="overflow-hidden rounded-lg border bg-muted/40 text-sm">
      <PositionImage position={position} />
      <div className="p-3">
        <h2 className="text-sm font-semibold">시작 자세 · {label} <span className="whitespace-nowrap font-normal text-muted-foreground">(파란 도복 = 나)</span></h2>
        <PositionDetails position={position} />
      </div>
      <Link href={positionHref(position)} className="flex min-h-12 items-center justify-between gap-2 border-t bg-background px-3 font-semibold active:bg-muted">
        {label}에서 할 수 있는 기술 {count}개 <span aria-hidden>›</span>
      </Link>
    </section>
  );
}
