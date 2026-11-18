"use client";

import { useState } from "react";
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "@/lib/db";
import { TECHNIQUE_NOTE_MAX_LENGTH } from "@/lib/constants";
import { saveTechniqueNote } from "@/lib/techniqueNotes";
import { extractLinks } from "@/lib/links";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const SAVED_MESSAGE_MS = 2000;

function NoteEditor({ nameKo, initial }: { nameKo: string; initial: string }) {
  const [text, setText] = useState(initial);
  const [saved, setSaved] = useState(false);
  const dirty = text.trim() !== initial;
  const links = extractLinks(text);

  async function save() {
    await saveTechniqueNote(nameKo, text);
    setSaved(true);
    setTimeout(() => setSaved(false), SAVED_MESSAGE_MS);
  }

  // 이름이 바뀐 기술은 두 메모가 합쳐져 2000자를 넘을 수 있다 — 그런 메모는 지금 길이 안에서 고칠 수 있게 하고, 더 늘리지는 못하게 한다.
  return (
    <div className="space-y-2">
      <Textarea value={text} maxLength={Math.max(TECHNIQUE_NOTE_MAX_LENGTH, initial.length)} onChange={(e) => setText(e.target.value)}
        placeholder="관장님 팁, 내가 자주 놓치는 부분을 적어 두세요. 저장해 둔 유튜브·인스타 영상 주소를 붙여 넣으면 누르는 링크가 돼요." aria-label={`${nameKo} 내 메모`} />
      {links.length > 0 && (
        <ul className="flex flex-wrap gap-1.5" aria-label="메모 속 링크">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center rounded-full border px-3 text-sm active:bg-muted">▶ {l.label}</a>
            </li>
          ))}
        </ul>
      )}
      <div className="flex items-center justify-end gap-2">
        {saved && <span className="text-sm text-emerald-700 dark:text-emerald-400">저장됨</span>}
        <Button size="sm" variant="outline" disabled={!dirty} onClick={save}>메모 저장</Button>
      </div>
    </div>
  );
}

// 기술 화면의 "내 메모": 이 기기에만 저장되고 백업 파일에 함께 들어간다.
export function TechniqueNote({ nameKo }: { nameKo: string }) {
  // 기술을 바꾼 직후 잠깐 이전 기술의 결과가 남을 수 있어, 이름이 맞을 때만 입력칸을 만든다.
  const result = useLiveQuery(async () => ({ nameKo, note: await db.techniqueNotes.get(nameKo) }), [nameKo]);
  if (!result || result.nameKo !== nameKo) return null;
  const { note } = result;
  return (
    <section id="my-note" className="mt-5 scroll-mt-20">
      <h2 className="mb-2 text-base font-semibold">내 메모</h2>
      {/* 이전·다음 기술로 넘어가면(같은 화면, 다른 이름) 입력칸을 새로 만든다. 저장 직후에는 다시 그리지 않아 "저장됨"이 보인다. */}
      <NoteEditor key={nameKo} nameKo={nameKo} initial={note?.text ?? ""} />
    </section>
  );
}
