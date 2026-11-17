import { z } from "zod";

// 앱 보안 정책(CSP)은 문자열을 코드로 실행하는 eval을 막는다.
// Zod는 처음 쓸 때 eval이 되는지 Function("")으로 시험해 보는데, 이 시험이 브라우저에 보안 경고를 남긴다.
// 시험 없이 바로 기본 방식으로 검사하게 한다 (검사 결과는 같고, 입력칸 몇 개라 속도 차이는 없다).
z.config({ jitless: true });

export { z };
