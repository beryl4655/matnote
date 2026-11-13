// 즐겨찾기 켜고 끄기: 있으면 빼고, 없으면 맨 뒤에 더한다 (원본은 바꾸지 않음). DB·zod 없이 node로 점검된다.
export function toggleFavorite(list: string[] | undefined, value: string): string[] {
  const current = list ?? [];
  return current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
}
