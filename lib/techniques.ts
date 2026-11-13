import type { Technique } from "@/lib/db";

type Entry = [nameKo: string, nameEn: string];

// 기본 기술 사전 60개. DB가 처음 만들어질 때 한 번만 들어가며, 이후 추가 기술은 사용자가 직접 넣는다.
// 명칭은 국내 도장에서 흔히 쓰는 음차 기준이며, 도장마다 다르면 이 목록에서 고친다.
const TECHNIQUES_BY_POSITION: Record<string, Entry[]> = {
  스탠딩: [
    ["더블 레그 테이크다운", "Double Leg Takedown"],
    ["싱글 레그 테이크다운", "Single Leg Takedown"],
    ["앵클 픽", "Ankle Pick"],
    ["오소토가리", "Osoto Gari"],
    ["스냅다운", "Snap Down"],
    ["가드 풀", "Guard Pull"],
    ["길로틴 초크", "Guillotine Choke"],
  ],
  가드: [
    ["암바", "Armbar"],
    ["트라이앵글 초크", "Triangle Choke"],
    ["오모플라타", "Omoplata"],
    ["기무라", "Kimura"],
    ["루프 초크", "Loop Choke"],
    ["시저 스윕", "Scissor Sweep"],
    ["힙 범프 스윕", "Hip Bump Sweep"],
    ["플라워 스윕", "Flower Sweep"],
    ["버터플라이 스윕", "Butterfly Sweep"],
    ["데라히바 스윕", "De La Riva Sweep"],
    ["X 가드 스윕", "X-Guard Sweep"],
    ["스파이더 가드 스윕", "Spider Guard Sweep"],
    ["오버헤드 스윕", "Overhead Sweep"],
    ["베림볼로", "Berimbolo"],
    ["가드 리텐션", "Guard Retention"],
  ],
  하프가드: [
    ["올드스쿨 스윕", "Old School Sweep"],
    ["딥 하프 가드 스윕", "Deep Half Guard Sweep"],
    ["도그파이트 스윕", "Dogfight Sweep"],
  ],
  패스: [
    ["토리안도 패스", "Toreando Pass"],
    ["니 슬라이스 패스", "Knee Slice Pass"],
    ["더블 언더 패스", "Double Under Pass"],
    ["오버 언더 패스", "Over-Under Pass"],
    ["스택 패스", "Stack Pass"],
    ["레그 드래그", "Leg Drag"],
    ["롱스텝 패스", "Long Step Pass"],
    ["X 패스", "X-Pass"],
  ],
  사이드: [
    ["아메리카나", "Americana"],
    ["페이퍼 커터 초크", "Paper Cutter Choke"],
    ["다스 초크", "D'Arce Choke"],
    ["니 온 벨리", "Knee on Belly"],
    ["파 사이드 암바", "Far Side Armbar"],
  ],
  마운트: [
    ["크로스 칼라 초크", "Cross Collar Choke"],
    ["에제키엘 초크", "Ezekiel Choke"],
    ["암 트라이앵글 초크", "Arm Triangle Choke"],
    ["S 마운트 암바", "S-Mount Armbar"],
  ],
  백: [
    ["리어 네이키드 초크", "Rear Naked Choke"],
    ["보우 앤 애로우 초크", "Bow and Arrow Choke"],
    ["슬라이딩 칼라 초크", "Sliding Collar Choke"],
    ["백 테이크", "Back Take"],
    ["바디 트라이앵글", "Body Triangle"],
  ],
  터틀: [
    ["클락 초크", "Clock Choke"],
    ["크루시픽스", "Crucifix"],
  ],
  레그락: [
    ["스트레이트 풋락", "Straight Ankle Lock"],
    ["니바", "Kneebar"],
    ["토홀드", "Toe Hold"],
    ["힐훅", "Heel Hook"],
    ["카프 슬라이서", "Calf Slicer"],
  ],
  이스케이프: [
    ["엘보 이스케이프", "Elbow Escape"],
    ["브릿지 앤 롤", "Bridge and Roll (Upa)"],
    ["사이드 가드 리커버리", "Side Control Guard Recovery"],
    ["백 이스케이프", "Back Escape"],
    ["테크니컬 스탠드업", "Technical Stand-up"],
    ["그랜비 롤", "Granby Roll"],
  ],
};

export const DEFAULT_TECHNIQUES: Technique[] = Object.entries(TECHNIQUES_BY_POSITION).flatMap(([position, entries]) =>
  entries.map(([nameKo, nameEn]) => ({ nameKo, nameEn, position, isCustom: false })),
);

export const TECHNIQUE_POSITIONS = Object.keys(TECHNIQUES_BY_POSITION);

// 배우기 > 기술 사전: 한글·영문 이름으로 찾고 포지션별로 묶는다. 사용자가 만든 포지션은 기본 포지션 뒤에 붙인다.
export function groupTechniques(techniques: Technique[], query: string): { position: string; items: Technique[] }[] {
  const q = query.trim().toLowerCase();
  const hit = (t: Technique) => !q || t.nameKo.toLowerCase().includes(q) || (t.nameEn ?? "").toLowerCase().includes(q);
  const positions = [...new Set([...TECHNIQUE_POSITIONS, ...techniques.map((t) => t.position)])];
  return positions
    .map((position) => ({ position, items: techniques.filter((t) => t.position === position && hit(t)) }))
    .filter((g) => g.items.length > 0);
}
