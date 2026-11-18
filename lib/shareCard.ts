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
  profileLine?: string; // 사용자가 고른 것만: 예 "블루 벨트 · 우리동네 주짓수"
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
  // 위쪽 로고를 뺀 만큼 내용을 위로 올려 카드 안에서 균형을 맞춘다

  ctx.fillStyle = FG;
  ctx.font = font(84);
  ctx.fillText(`${d.monthLabel}의 매트노트`, PAD, 220);
  if (d.profileLine) {
    ctx.fillStyle = MUTED;
    ctx.font = font(40, 500);
    ctx.fillText(d.profileLine, PAD, 290, CARD_WIDTH - PAD * 2);
  }

  const col2 = CARD_WIDTH / 2 + 20;
  drawStat(ctx, PAD, 400, "수련", `${d.sessions}회`);
  drawStat(ctx, col2, 400, "수련 시간", d.timeLabel);
  drawStat(ctx, PAD, 650, "연속 수련", `🔥 ${d.streakWeeks}주`);
  drawStat(ctx, col2, 650, "업적", `🏅 ${d.badges}/${d.totalBadges}`);

  if (d.topTechnique) {
    ctx.fillStyle = MUTED;
    ctx.font = font(40, 500);
    ctx.fillText("가장 많이 연습한 기술", PAD, 900);
    ctx.fillStyle = ACCENT;
    ctx.font = font(76);
    ctx.fillText(d.topTechnique, PAD, 1000, CARD_WIDTH - PAD * 2);
  }

  ctx.fillStyle = MUTED;
  ctx.font = font(36, 500);
  ctx.fillText("주짓수 수련 노트 · 매트노트 · matnote.pages.dev", PAD, CARD_HEIGHT - PAD, CARD_WIDTH - PAD * 2);
}
