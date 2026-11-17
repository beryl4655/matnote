"use client";

import { useSyncExternalStore } from "react";
import { THEMES, type Theme, readTheme, saveTheme } from "@/lib/theme";
import { SELECT_CLASS } from "@/components/ui/select-class";

const CHANGE_EVENT = "matnote-theme";
const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

// 바꾸는 즉시 화면에 적용된다. 이 기기에만 저장되고 백업에는 들어가지 않는다.
export function ThemeSelect() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "light" as Theme);
  return (
    <select name="theme" className={SELECT_CLASS} aria-label="화면 테마" value={theme}
      onChange={(e) => { saveTheme(e.target.value as Theme); window.dispatchEvent(new Event(CHANGE_EVENT)); }}>
      {THEMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
    </select>
  );
}
