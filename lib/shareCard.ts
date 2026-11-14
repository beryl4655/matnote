// 수련 기록 공유 카드: 기기 안의 캔버스로 그린다 (서버 없음, 이름 등 개인정보 없음).
export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350; // 인스타 게시물 세로 비율 4:5

export interface ShareCardData {
  monthLabel: string; // 예: "11월"
  sessions: number;
  timeLabel: string; // 예: "15시간 30분"
  streakWeeks: number;
  topTechnique?: string;
  badges: number;
  totalBadges: number;
}

const BG = "#171717";
const FG = "#ffffff";
const MUTED = "rgba(255,255,255,0.55)";
const ACCENT = "#10b981";
const FONT = `"Pretendard", "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", system-ui, sans-serif`;
const PAD = 96;

function font(px: number, weight = 700) {
  return `${weight} ${px}px ${FONT}`;
}

// 흰 띠 로고 (앱 아이콘과 같은 모양)
function drawBelt(ctx: CanvasRenderingContext2D, x: number, y: number, width: number) {
  const h = width * 0.15;
  ctx.fillStyle = FG;
  if (typeof ctx.roundRect === "function") {
    ctx.beginPath();
    ctx.roundRect(x, y, width, h, h * 0.15);
    ctx.fill();
  } else {
    ctx.fillRect(x, y, width, h); // 둥근 사각형을 못 그리는 옛 브라우저(iOS 15 이하)
  }
  ctx.fillStyle = BG;
  ctx.fillRect(x + width * 0.64, y, width * 0.17, h);
}

function drawStat(ctx: CanvasRenderingContext2D, x: number, y: number, label: string, value: string) {
  ctx.fillStyle = MUTED;
  ctx.font = font(40, 500);
  ctx.fillText(label, x, y);
  ctx.fillStyle = FG;
  ctx.font = font(96);
  ctx.fillText(value, x, y + 110);
}

export function drawShareCard(ctx: CanvasRenderingContext2D, d: ShareCardData) {
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.textBaseline = "alphabetic";
  drawBelt(ctx, PAD, PAD, 220);

  ctx.fillStyle = FG;
  ctx.font = font(84);
  ctx.fillText(`${d.monthLabel}의 매트노트`, PAD, 330);

  const col2 = CARD_WIDTH / 2 + 20;
  drawStat(ctx, PAD, 480, "수련", `${d.sessions}회`);
  drawStat(ctx, col2, 480, "수련 시간", d.timeLabel);
  drawStat(ctx, PAD, 720, "연속 수련", `🔥 ${d.streakWeeks}주`);
  drawStat(ctx, col2, 720, "업적", `🏅 ${d.badges}/${d.totalBadges}`);

  if (d.topTechnique) {
    ctx.fillStyle = MUTED;
    ctx.font = font(40, 500);
    ctx.fillText("가장 많이 연습한 기술", PAD, 960);
    ctx.fillStyle = ACCENT;
    ctx.font = font(76);
    ctx.fillText(d.topTechnique, PAD, 1060, CARD_WIDTH - PAD * 2);
  }

  ctx.fillStyle = MUTED;
  ctx.font = font(36, 500);
  ctx.fillText("주짓수 수련 노트 · 매트노트", PAD, CARD_HEIGHT - PAD);
}
