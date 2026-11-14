import { db } from "@/lib/db";
import { IMAGE_CACHE } from "@/lib/offlineImages";

const LOCAL_KEY_PREFIX = "matnote.";

// 이 기기의 매트노트 데이터를 모두 지운다: 기록·설정·메모(IndexedDB), 보기 설정(localStorage), 미리 받은 그림.
// 앱 화면 파일(오프라인 캐시)은 남겨 두어 지운 뒤에도 앱은 그대로 열린다. 되돌릴 수 없다.
const WIPE_TIMEOUT_MS = 8000;

// 다른 탭·앱 창이 데이터베이스를 붙잡고 있으면 삭제가 끝나지 않으므로 시간 제한을 둔다.
function withTimeout<T>(promise: Promise<T>, ms: number) {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) => setTimeout(() => reject(new Error("blocked")), ms)),
  ]);
}

export async function wipeAllData() {
  await withTimeout(db.delete(), WIPE_TIMEOUT_MS);
  try {
    Object.keys(localStorage).filter((k) => k.startsWith(LOCAL_KEY_PREFIX)).forEach((k) => localStorage.removeItem(k));
  } catch {
    // 저장소를 못 쓰는 환경이면 지울 것도 없다.
  }
  if ("caches" in window) await caches.delete(IMAGE_CACHE);
}
