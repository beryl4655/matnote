import { useSyncExternalStore } from "react";

// 첫 기록 뒤 "알림 받을까요?" 제안을 한 번만 보여 주기 위한 표시 (이 기기 브라우저 저장소).
const ADDED_KEY = "matnote.reminderAdded";
const DISMISSED_KEY = "matnote.reminderPromptDismissed";
const CHANGE_EVENT = "matnote-reminder";

function readHidden() {
  try {
    return localStorage.getItem(ADDED_KEY) === "1" || localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return true; // 저장소를 못 쓰면 매번 묻지 않도록 숨긴다.
  }
}

function set(key: string) {
  try {
    localStorage.setItem(key, "1");
  } catch {
    // 저장이 막힌 환경
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

const subscribe = (onChange: () => void) => {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
};

export const useReminderPromptHidden = () => useSyncExternalStore(subscribe, readHidden, () => true);
export const markReminderAdded = () => set(ADDED_KEY);
export const dismissReminderPrompt = () => set(DISMISSED_KEY);
