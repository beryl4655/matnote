import { matchesText } from "./hangul.ts";

// 도장 정보 처리 로직. 데이터(data/dojos.json)는 앱에 함께 묶어 배포하며 서버에서 받아오지 않는다.

// 앞 4개는 수업 종류, 뒤 4개는 이용 조건·편의시설. 확인된 것만 넣고, 없으면 "확인 안 됨"으로 본다.
export const DOJO_TAGS = ["오픈매트", "노기", "키즈", "여성반", "일일 체험", "외부인 오픈매트", "주차", "샤워실"] as const;
export type DojoTag = (typeof DOJO_TAGS)[number];

export interface Dojo {
  id: string;
  name: string;
  region: string;
  district: string;
  address?: string;
  lat?: number;
  lng?: number;
  affiliation?: string;
  hours?: string;
  fee?: string;
  phone?: string;
  instagram?: string;
  website?: string;
  tags: DojoTag[];
  verifiedAt: string;
  sources?: string[];
}

export interface Position {
  lat: number;
  lng: number;
}

const EARTH_RADIUS_KM = 6371;
const toRad = (deg: number) => (deg * Math.PI) / 180;

// 두 좌표 사이 직선거리(km). 계산은 기기 안에서만 하며 위치를 어디에도 보내지 않는다.
export function distanceKm(a: Position, b: Position): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

// 좌표가 없는 도장(주소 미확인)은 거리를 계산할 수 없다.
export function dojoDistance(from: Position, d: Dojo): number | null {
  return d.lat === undefined || d.lng === undefined ? null : distanceKm(from, { lat: d.lat, lng: d.lng });
}

export interface DojoFilter {
  query: string;
  area: string;
  tags: DojoTag[];
}

// area는 "서울"(시·도 전체) 또는 "서울 마포구"(구 단위). 검색어는 이름·지역·계열에서 찾고, 고른 태그는 모두 가진 도장만 남긴다.
export function filterDojos(dojos: Dojo[], { query, area, tags }: DojoFilter): Dojo[] {
  return dojos.filter((d) =>
    (!area || d.region === area || `${d.region} ${d.district}` === area) &&
    tags.every((t) => d.tags.includes(t)) &&
    [d.name, d.region, d.district, d.affiliation ?? ""].some((s) => matchesText(s, query)), // 초성 검색 포함
  );
}

// 내 위치가 있으면 가까운 순(좌표 없는 곳은 맨 뒤), 없으면 지역·구·이름 순.
export function sortDojos(dojos: Dojo[], from: Position | null): Dojo[] {
  if (from) {
    const far = (d: Dojo) => dojoDistance(from, d) ?? Infinity;
    return [...dojos].sort((a, b) => far(a) - far(b));
  }
  const ko = (a: string, b: string) => a.localeCompare(b, "ko");
  return [...dojos].sort((a, b) => ko(a.region, b.region) || ko(a.district, b.district) || ko(a.name, b.name));
}

// 지역 선택 상자용: 시·도마다 "전체" 다음에 구 목록.
export function areasOf(dojos: Dojo[]): { region: string; districts: string[] }[] {
  const map = new Map<string, Set<string>>();
  dojos.forEach((d) => map.set(d.region, (map.get(d.region) ?? new Set()).add(d.district)));
  return [...map].sort(([a], [b]) => a.localeCompare(b, "ko"))
    .map(([region, set]) => ({ region, districts: [...set].sort((a, b) => a.localeCompare(b, "ko")) }));
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)}m` : `${km.toFixed(1)}km`;
}

// 사용자가 버튼을 누를 때만 지도 서비스로 넘어간다. 넘어가는 정보는 도장 이름·주소·좌표뿐이다.
export function mapLinks(d: Dojo) {
  const query = encodeURIComponent(d.address ?? `${d.region} ${d.district} ${d.name}`);
  const hasCoords = d.lat !== undefined && d.lng !== undefined;
  return {
    naver: `https://map.naver.com/p/search/${query}`,
    kakao: hasCoords ? `https://map.kakao.com/link/map/${encodeURIComponent(d.name)},${d.lat},${d.lng}` : `https://map.kakao.com/link/search/${query}`,
  };
}
