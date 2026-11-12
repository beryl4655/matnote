// 도장 정보는 앱에 함께 묶어 배포하는 고정 데이터다. 서버에서 받아오지 않으므로 사용자 정보가 밖으로 나갈 길이 없다.
// 정보를 바꾸려면 이 목록을 고치고 다시 배포한다.

// 앞 4개는 수업 종류, 뒤 4개는 이용 조건·편의시설. 확인된 것만 넣고, 없으면 "확인 안 됨"으로 본다.
export const DOJO_TAGS = ["오픈매트", "노기", "키즈", "여성반", "일일 체험", "외부인 오픈매트", "주차", "샤워실"] as const;
export type DojoTag = (typeof DOJO_TAGS)[number];

export interface Dojo {
  id: string;
  name: string;
  region: string;
  district: string;
  address: string;
  lat: number;
  lng: number;
  affiliation?: string;
  hours?: string;
  fee?: string;
  phone?: string;
  instagram?: string;
  tags: DojoTag[];
  verifiedAt: string;
  isSample: boolean;
}

export interface Position {
  lat: number;
  lng: number;
}

// 화면 확인용 예시. 이름·주소·연락처는 모두 가짜이며 좌표는 각 시·구 중심 근처의 대략값이다.
export const DOJOS: Dojo[] = [
  { id: "sample-01", name: "예시 도장 강남", region: "서울", district: "강남구", address: "서울 강남구 (예시 주소)", lat: 37.4979, lng: 127.0276, affiliation: "예시 계열 A", hours: "평일 07:00·19:00·21:00 / 토 11:00", fee: "월 20만 원 · 일일 체험 2만 원", tags: ["오픈매트", "노기", "일일 체험", "샤워실"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-02", name: "예시 도장 마포", region: "서울", district: "마포구", address: "서울 마포구 (예시 주소)", lat: 37.5563, lng: 126.9220, affiliation: "예시 계열 B", hours: "평일 19:30·21:00", fee: "월 17만 원", tags: ["여성반", "키즈", "샤워실"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-03", name: "예시 도장 송파", region: "서울", district: "송파구", address: "서울 송파구 (예시 주소)", lat: 37.5145, lng: 127.1059, hours: "평일 20:00 / 일 오픈매트 14:00", fee: "월 18만 원 · 오픈매트 1회 1만 원", tags: ["오픈매트", "외부인 오픈매트", "주차"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-04", name: "예시 도장 분당", region: "경기", district: "성남시", address: "경기 성남시 (예시 주소)", lat: 37.3827, lng: 127.1189, affiliation: "예시 계열 A", hours: "평일 06:30·20:00", tags: ["노기", "키즈", "주차"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-05", name: "예시 도장 수원", region: "경기", district: "수원시", address: "경기 수원시 (예시 주소)", lat: 37.2636, lng: 127.0286, hours: "평일 19:00·20:30", fee: "월 15만 원 · 일일 체험 무료", tags: ["오픈매트", "여성반", "일일 체험", "외부인 오픈매트", "주차", "샤워실"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-06", name: "예시 도장 부평", region: "인천", district: "부평구", address: "인천 부평구 (예시 주소)", lat: 37.4894, lng: 126.7245, tags: ["키즈"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-07", name: "예시 도장 해운대", region: "부산", district: "해운대구", address: "부산 해운대구 (예시 주소)", lat: 35.1631, lng: 129.1636, affiliation: "예시 계열 B", hours: "평일 20:00 / 토 오픈매트 13:00", fee: "월 16만 원", tags: ["오픈매트", "노기", "여성반", "외부인 오픈매트", "샤워실"], verifiedAt: "2026-11-12", isSample: true },
  { id: "sample-08", name: "예시 도장 대구", region: "대구", district: "중구", address: "대구 중구 (예시 주소)", lat: 35.8693, lng: 128.6062, hours: "평일 19:30", tags: [], verifiedAt: "2026-11-12", isSample: true },
];

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

// 두 좌표 사이 직선거리(km). 계산은 기기 안에서만 하며 위치를 어디에도 보내지 않는다.
export function distanceKm(a: Position, b: Position): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export interface DojoFilter {
  query: string;
  region: string;
  tags: DojoTag[];
}

// 검색어는 이름·지역·계열에서 찾고, 고른 태그는 모두 가진 도장만 남긴다.
export function filterDojos(dojos: Dojo[], { query, region, tags }: DojoFilter): Dojo[] {
  const q = query.trim().toLowerCase();
  return dojos.filter((d) =>
    (!region || d.region === region) &&
    tags.every((t) => d.tags.includes(t)) &&
    (!q || [d.name, d.region, d.district, d.affiliation ?? ""].some((s) => s.toLowerCase().includes(q))),
  );
}

// 내 위치가 있으면 가까운 순, 없으면 지역·이름 순.
export function sortDojos(dojos: Dojo[], from: Position | null): Dojo[] {
  if (from) return [...dojos].sort((a, b) => distanceKm(from, a) - distanceKm(from, b));
  return [...dojos].sort((a, b) => a.region.localeCompare(b.region, "ko") || a.name.localeCompare(b.name, "ko"));
}

export const regionsOf = (dojos: Dojo[]) => [...new Set(dojos.map((d) => d.region))].sort((a, b) => a.localeCompare(b, "ko"));

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}

// 사용자가 버튼을 누를 때만 지도 서비스로 넘어간다. 넘어가는 정보는 도장 이름·좌표뿐이다.
export function mapLinks(d: Dojo) {
  return {
    naver: `https://map.naver.com/p/search/${encodeURIComponent(d.isSample ? `${d.region} ${d.district}` : d.address)}`,
    kakao: `https://map.kakao.com/link/map/${encodeURIComponent(d.name)},${d.lat},${d.lng}`,
  };
}
