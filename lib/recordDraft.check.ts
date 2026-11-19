// 실행: node lib/recordDraft.check.ts
import assert from "node:assert/strict";
const store = new Map<string, string>();
Object.assign(globalThis, { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) } });
const { canonical, draftKey, readDraft, writeDraft } = await import("./recordDraft.ts");

assert.equal(canonical({ b: 1, a: [2, { d: 1, c: 2 }] }), canonical({ a: [2, { c: 2, d: 1 }], b: 1 })); // 키 순서 무시
assert.notEqual(canonical({ a: [1, 2] }), canonical({ a: [2, 1] })); // 배열 순서는 그대로
const key = draftKey();
writeDraft(key, { date: "2026-11-19", techniqueIds: [1], note: "메모" });
assert.equal(readDraft(key)?.note, "메모");
assert.equal(readDraft(key, Date.now() + 8 * 24 * 60 * 60 * 1000), null); // 일주일 지나면 버림
assert.equal(store.has(key), false);
store.set(key, "{깨진 값");
assert.equal(readDraft(key), null);
assert.equal(draftKey(5), "matnote.recordDraft:5");
console.log("recordDraft: OK");
