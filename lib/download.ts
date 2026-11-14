// 서버를 거치지 않고 브라우저 안에서 파일을 만들어 기기에 저장한다 (백업·CSV·캘린더 파일 공용).
const REVOKE_DELAY_MS = 1000; // 바로 해제하면 일부 브라우저(특히 모바일)에서 내려받기가 끊긴다.

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS);
}

export const downloadIcsFile = (text: string, filename: string) =>
  downloadBlob(new Blob([text], { type: "text/calendar;charset=utf-8" }), filename);
