import { START_POSITIONS, type StartPosition } from "@/lib/techniqueGuide";

type Point = [number, number];
interface Figure { head: Point; lines: Point[][] }
interface Pose { view: "옆" | "위"; opp: Figure; me: Figure }

const ME_COLOR = "#2563eb";
const OPP_COLOR = "#9ca3af";
const LIMB_WIDTH = 7;
const HEAD_RADIUS = 8;

// 단순한 막대 인형 그림. 손·발의 세세한 위치보다 "누가 어디에 있는지"를 보여 주는 용도다.
const LYING_OPP: Figure = { head: [40, 110], lines: [[[48, 110], [140, 110]], [[140, 110], [180, 112], [214, 114]], [[140, 110], [176, 104], [210, 104]]] };
const KNEELING_OPP: Figure = { head: [138, 40], lines: [[[178, 118], [144, 118], [152, 84], [142, 52]], [[142, 58], [122, 82], [108, 98]]] };
const TOP_VIEW_OPP: Figure = { head: [40, 65], lines: [[[52, 45], [52, 85]], [[52, 65], [130, 65]], [[130, 55], [200, 45]], [[130, 75], [200, 85]], [[52, 45], [80, 30]], [[52, 85], [70, 105]]] };

const POSES: Record<StartPosition, Pose> = {
  standing: {
    view: "옆",
    me: { head: [85, 26], lines: [[[85, 34], [88, 68]], [[88, 68], [78, 96], [74, 118]], [[88, 68], [98, 94], [100, 118]], [[86, 40], [108, 50], [118, 46]], [[86, 42], [106, 58], [116, 60]]] },
    opp: { head: [155, 26], lines: [[[155, 34], [152, 68]], [[152, 68], [162, 96], [166, 118]], [[152, 68], [142, 94], [140, 118]], [[154, 40], [132, 50], [122, 46]], [[154, 42], [134, 58], [124, 60]]] },
  },
  "closed-guard": {
    view: "옆",
    opp: KNEELING_OPP,
    me: { head: [30, 108], lines: [[[38, 110], [104, 110]], [[104, 110], [128, 76], [162, 80]], [[50, 106], [92, 82], [134, 60]]] },
  },
  "open-guard": {
    view: "옆",
    opp: { head: [120, 50], lines: [[[170, 118], [142, 118], [146, 88], [128, 58]], [[130, 62], [114, 72], [104, 80]]] },
    me: { head: [30, 108], lines: [[[38, 110], [86, 106]], [[86, 106], [104, 82], [140, 86]], [[86, 106], [108, 92], [116, 72]], [[48, 106], [80, 84], [104, 78]]] },
  },
  "butterfly-guard": {
    view: "옆",
    opp: { head: [120, 54], lines: [[[178, 118], [138, 118], [148, 90], [128, 62]], [[130, 66], [104, 76], [90, 72]]] },
    me: { head: [70, 58], lines: [[[72, 66], [66, 108]], [[66, 108], [100, 96], [140, 104]], [[66, 108], [96, 110], [118, 112]], [[72, 72], [100, 70], [120, 64]]] },
  },
  "dlr-guard": {
    view: "옆",
    opp: { head: [150, 22], lines: [[[150, 30], [148, 64]], [[148, 64], [132, 90], [128, 118]], [[148, 64], [162, 92], [166, 118]], [[150, 36], [134, 58], [124, 74]]] },
    me: { head: [30, 110], lines: [[[38, 110], [84, 106]], [[84, 106], [118, 84], [138, 96], [128, 104]], [[84, 106], [110, 74], [146, 62]], [[50, 108], [96, 112], [126, 114]]] },
  },
  "half-guard": {
    view: "옆",
    opp: { head: [58, 84], lines: [[[68, 86], [140, 88]], [[140, 88], [162, 108], [204, 116]], [[140, 88], [128, 104], [124, 118]]] },
    me: { head: [30, 112], lines: [[[38, 114], [112, 114]], [[112, 114], [150, 100], [180, 110]], [[112, 114], [154, 118], [182, 116]], [[52, 110], [88, 98], [116, 94]]] },
  },
  "guard-top": {
    view: "옆",
    opp: { head: [210, 110], lines: [[[202, 110], [150, 110]], [[150, 110], [128, 82], [112, 90]], [[150, 110], [132, 92], [116, 100]]] },
    me: { head: [70, 40], lines: [[[74, 48], [66, 80]], [[66, 80], [60, 100], [56, 118]], [[66, 80], [80, 100], [84, 118]], [[76, 54], [100, 78], [116, 88]]] },
  },
  "side-control": {
    view: "위",
    opp: TOP_VIEW_OPP,
    me: { head: [84, 38], lines: [[[86, 52], [96, 108]], [[96, 108], [70, 124]], [[96, 108], [128, 124]], [[86, 56], [58, 46]], [[88, 62], [118, 54]]] },
  },
  mount: {
    view: "옆",
    opp: LYING_OPP,
    me: { head: [97, 54], lines: [[[110, 100], [100, 62]], [[110, 100], [96, 116], [130, 118]], [[100, 68], [78, 92], [64, 104]]] },
  },
  "knee-on-belly": {
    view: "옆",
    opp: LYING_OPP,
    me: { head: [100, 36], lines: [[[106, 76], [102, 44]], [[106, 76], [110, 102], [136, 100]], [[106, 76], [86, 98], [78, 118]], [[102, 52], [80, 80], [66, 102]], [[102, 52], [124, 74], [140, 96]]] },
  },
  "north-south": {
    view: "위",
    opp: { head: [90, 65], lines: [[[102, 45], [102, 85]], [[102, 65], [170, 65]], [[170, 55], [225, 45]], [[170, 75], [225, 85]], [[102, 45], [125, 30]], [[102, 85], [125, 100]]] },
    me: { head: [132, 65], lines: [[[120, 50], [120, 80]], [[120, 65], [56, 65]], [[56, 65], [22, 45]], [[56, 65], [22, 85]], [[120, 50], [150, 40]], [[120, 80], [150, 90]]] },
  },
  "back-control": {
    view: "옆",
    opp: { head: [158, 52], lines: [[[142, 112], [152, 64]], [[142, 112], [182, 98], [216, 114]]] },
    me: { head: [126, 46], lines: [[[104, 114], [120, 62]], [[104, 114], [134, 98], [156, 106]], [[122, 68], [150, 72], [166, 88]], [[116, 84], [144, 96], [162, 92]]] },
  },
  turtle: {
    view: "옆",
    opp: { head: [98, 104], lines: [[[182, 118], [150, 118], [152, 88], [108, 96]], [[112, 96], [118, 118]]] },
    me: { head: [110, 70], lines: [[[170, 88], [120, 76]], [[126, 80], [110, 104]], [[170, 88], [186, 118]], [[170, 88], [204, 110], [214, 118]]] },
  },
  "leg-entanglement": {
    view: "옆",
    opp: { head: [212, 94], lines: [[[204, 100], [150, 108]], [[150, 108], [118, 98], [92, 96]], [[150, 108], [130, 116], [110, 118]]] },
    me: { head: [30, 108], lines: [[[38, 110], [96, 110]], [[96, 110], [124, 88], [138, 100]], [[96, 110], [128, 112], [142, 106]], [[50, 108], [78, 96], [94, 96]]] },
  },
};

function FigureSvg({ figure, color }: { figure: Figure; color: string }) {
  return (
    <g stroke={color} fill="none" strokeWidth={LIMB_WIDTH} strokeLinecap="round" strokeLinejoin="round">
      {figure.lines.map((pts, i) => <polyline key={i} points={pts.map((p) => p.join(",")).join(" ")} />)}
      <circle cx={figure.head[0]} cy={figure.head[1]} r={HEAD_RADIUS} fill={color} stroke="none" />
    </g>
  );
}

function Legend() {
  return (
    <span className="flex gap-3 text-xs">
      <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-full" style={{ background: ME_COLOR }} />나</span>
      <span className="flex items-center gap-1"><span className="inline-block size-2.5 rounded-full" style={{ background: OPP_COLOR }} />상대</span>
    </span>
  );
}

export function PositionDiagram({ position }: { position: StartPosition }) {
  const pose = POSES[position];
  const info = START_POSITIONS[position];
  return (
    <figure className="rounded-lg border p-3">
      <div className="mb-1 flex items-center justify-between">
        <span className="text-sm font-semibold">시작 자세 · {info.label}</span>
        <Legend />
      </div>
      <svg viewBox="0 0 240 130" role="img" aria-label={`${info.label}: ${info.caption}`} className="w-full">
        <line x1="0" y1="122" x2="240" y2="122" stroke="currentColor" strokeOpacity={pose.view === "옆" ? 0.2 : 0} />
        <FigureSvg figure={pose.opp} color={OPP_COLOR} />
        <FigureSvg figure={pose.me} color={ME_COLOR} />
      </svg>
      <figcaption className="text-xs text-muted-foreground">{info.caption} ({pose.view}에서 본 모습)</figcaption>
    </figure>
  );
}
