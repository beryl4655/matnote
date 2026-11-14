// 빌드 전: 교본(data/techniques.json)을 기술 하나씩 작은 파일(public/guides/<번호>.json)로 나눈다.
// 기술 화면이 208개 전체(약 100KB)를 받지 않고, 연 기술 하나(약 2KB)만 받게 하기 위함이다.
// 번호는 가벼운 색인(data/techniqueIndex.json)의 순서와 같다 — 순서가 어긋나면 빌드를 멈춘다.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const guides = JSON.parse(readFileSync(new URL("data/techniques.json", root), "utf8"));
const index = JSON.parse(readFileSync(new URL("data/techniqueIndex.json", root), "utf8"));

if (guides.length !== index.length || guides.some((g, i) => g.nameKo !== index[i].nameKo)) {
  throw new Error("교본과 색인의 순서가 다릅니다. tech/merge 스크립트로 색인을 다시 만드세요.");
}

const outDir = new URL("public/guides/", root);
rmSync(outDir, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });
guides.forEach((g, i) => writeFileSync(new URL(`${i}.json`, outDir), JSON.stringify(g)));
console.log(`split-guides: ${guides.length}개 교본 파일`);
