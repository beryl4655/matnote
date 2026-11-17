"use client";

import { useRef } from "react";
import { cn } from "@/lib/utils";

// 아이폰 사파리의 날짜 입력칸은 자기 마음대로 폭을 정해(휠 달력용 기본 폭) 칸 밖으로 튀어나온다.
// 그래서 화면에 보이는 칸은 일반 상자로 그리고, 진짜 날짜 입력칸은 그 위에 투명하게 겹쳐 "누르면 달력이 열리는" 역할만 맡긴다.
// 상자 밖으로 나갈 수 없도록 overflow-hidden으로 가둔다.
const PLACEHOLDER = "날짜 선택";

function formatKorean(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  min?: string;
  max?: string;
  ariaLabel: string;
  name?: string;
  className?: string;
  // 보이는 글자 모양 (기본: "2024년 12월 25일")
  format?: (iso: string) => string;
  // 값이 있을 때 "지우기"를 보여 줄지 (꼭 있어야 하는 날짜는 끈다)
  clearable?: boolean;
};

export function DateBox({ value, onChange, onBlur, min, max, ariaLabel, name, className, format = formatKorean, clearable = true }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  // 컴퓨터 브라우저는 투명 칸을 눌러도 달력이 안 뜰 수 있어 직접 연다 (지원하지 않으면 기본 동작)
  const openPicker = () => { try { inputRef.current?.showPicker(); } catch {} };

  // 테두리를 안쪽 그림자로 그린다: border를 쓰면 안쪽 높이가 42px로 줄어 "지우기" 버튼이 44px 터치 크기를 못 채운다
  return (
    <div className={cn("relative flex h-11 w-full min-w-0 items-center overflow-hidden rounded-lg px-3 text-base shadow-[inset_0_0_0_1px_var(--input)] focus-within:shadow-[inset_0_0_0_1px_var(--ring)] focus-within:ring-3 focus-within:ring-ring/50 md:text-sm dark:bg-input/30", className)}>
      <span aria-hidden className={cn("min-w-0 flex-1 truncate", !value && "text-muted-foreground")}>{value ? format(value) : PLACEHOLDER}</span>
      <input ref={inputRef} type="date" name={name} aria-label={ariaLabel} value={value} min={min} max={max}
        onChange={(e) => onChange(e.target.value)} onBlur={onBlur} onClick={openPicker}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0" />
      {value && clearable && (
        <button type="button" onClick={() => onChange("")} className="relative z-10 -mr-2 flex h-11 shrink-0 items-center px-2 text-sm text-muted-foreground">
          지우기
        </button>
      )}
    </div>
  );
}
