// 화면 상태(보던 달·검색어·필터)를 주소의 # 뒤에 둔다: 다른 화면에 갔다가 뒤로 오면 그대로 열린다.
// # 뒤는 브라우저가 서버로 보내지 않아 검색어가 밖으로 나가지 않는다.
export function readHash(key: string): string {
  if (typeof window === "undefined") return "";
  return new URLSearchParams(window.location.hash.slice(1)).get(key) ?? "";
}

// 준 값만 바꾸고 나머지는 둔다. 빈 값은 지운다 (기본 상태면 주소가 깨끗하게).
export function writeHash(values: Record<string, string>) {
  const params = new URLSearchParams(window.location.hash.slice(1));
  for (const [k, v] of Object.entries(values)) {
    if (v) params.set(k, v);
    else params.delete(k);
  }
  const hash = params.toString();
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + (hash ? `#${hash}` : ""));
}
