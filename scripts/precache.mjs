// npm run build 직후(postbuild) 실행: out/ 전체 파일 목록과 내용 해시를 out/sw.js에 넣는다.
// 내용이 바뀌면 해시가 바뀌어 캐시 이름이 달라지므로, 배포할 때마다 옛 캐시가 자동으로 정리된다.
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const OUT_DIR = "out";
const SW_PATH = join(OUT_DIR, "sw.js");
const HASH_LENGTH = 12;

const files = readdirSync(OUT_DIR, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((path) => path !== SW_PATH)
  // 기술 그림 207장(약 7MB)은 설치 때 한꺼번에 받지 않고, 그 기술을 열 때 받아 서비스워커가 저장한다.
  .filter((path) => !relative(OUT_DIR, path).startsWith(`techniques${sep}`))
  // _headers는 Cloudflare 설정 파일이라 주소로 받을 수 없다. 넣으면 설치(addAll)가 통째로 실패한다.
  .filter((path) => relative(OUT_DIR, path) !== "_headers")
  // 설치 화면용 앱 미리보기·링크 미리보기 그림은 앱 안에서 쓰지 않으므로 오프라인으로 미리 받지 않는다.
  .filter((path) => !relative(OUT_DIR, path).startsWith(`screenshots${sep}`) && relative(OUT_DIR, path) !== "og-image.png")
  // 아이폰 시작 이미지는 아이폰이 홈 화면에 추가할 때 직접 받아 간다. 앱 안에서 쓰지 않으니 미리 받지 않는다.
  .filter((path) => !relative(OUT_DIR, path).startsWith(`startup${sep}`))
  .sort();

// out/record/index.html → /record/ (trailingSlash 설정과 같은 주소로 캐시해야 화면 이동 요청과 맞는다)
const toUrl = (path) => `/${relative(OUT_DIR, path).split(sep).join("/")}`.replace(/(^|\/)index\.html$/, "$1");

const hash = createHash("sha256");
files.forEach((path) => hash.update(path).update(readFileSync(path)));
const buildId = hash.digest("hex").slice(0, HASH_LENGTH);
const urls = files.map(toUrl);

const source = readFileSync(SW_PATH, "utf8");
const replaced = source
  .replace(/^const BUILD_ID = .*;$/m, `const BUILD_ID = "${buildId}";`)
  .replace(/^const PRECACHE = .*;$/m, `const PRECACHE = ${JSON.stringify(urls)};`);
if (replaced === source || !replaced.includes(buildId)) throw new Error("out/sw.js에서 교체할 BUILD_ID·PRECACHE 줄을 찾지 못했습니다.");

writeFileSync(SW_PATH, replaced);
console.log(`precache: ${urls.length}개 파일, BUILD_ID ${buildId}`);
