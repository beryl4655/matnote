// 앱 안에서 화면을 옮겨 다녔는지 기억한다 (뒤로 버튼이 브라우저 기록으로 돌아갈지, 상위 화면으로 갈지 정할 때 쓴다).
// 공유 링크나 홈 화면 앱으로 상세 화면을 바로 열면 돌아갈 기록이 없으므로 상위 화면으로 보낸다.
// ponytail: 화면 수만 센다 — 뒤로 간 뒤 다시 뒤로 가는 드문 경우엔 브라우저 기록이 끝나 앱 밖으로 나갈 수 있다. 필요하면 history.state로 깊이를 추적.
let visitedScreens = 0;

export function noteScreenVisit() {
  visitedScreens += 1;
}

export const canGoBackInApp = () => visitedScreens > 1;

// 아래 탭 4개 화면에는 뒤로 버튼을 두지 않는다.
export const TAB_ROOTS = ["/", "/records", "/learn", "/insights"];

export const parentOf = (path: string) => (path.startsWith("/learn/") ? "/learn/" : "/");
