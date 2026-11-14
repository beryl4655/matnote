// 실행: node lib/quiz.check.ts. 실패 시 예외로 종료한다.
import assert from "node:assert/strict";
import { EMPTY_PROGRESS, currentStreak, dailyQuiz, recordAnswer, type QuizEntry } from "./quiz.ts";

const e = (nameKo: string, position: string, level = "흰띠", image = "img"): QuizEntry => ({ nameKo, position, level, image });
const entries = [e("암바", "가드"), e("트라이앵글", "가드"), e("오모플라타", "가드"), e("기무라", "가드", "파란띠"), e("마운트 암바", "마운트"), e("니바", "레그락", "보라띠"), e("그림 없음", "가드", "흰띠", "")];

const q1 = dailyQuiz(entries, "2026-11-14", "white")!;
assert.equal(q1.choices.length, 4);
assert.ok(q1.choices.includes(q1.answer));
assert.equal(new Set(q1.choices.map((c) => c.nameKo)).size, 4); // 보기 중복 없음
assert.ok(["흰띠"].includes(q1.answer.level) && q1.answer.image); // 흰띠는 흰띠 기술만, 그림 있는 것만
assert.deepEqual(dailyQuiz(entries, "2026-11-14", "white"), q1); // 같은 날 같은 문제
const days = ["2026-11-15", "2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19"].map((d) => dailyQuiz(entries, d, "black")!.answer.nameKo);
assert.ok(new Set(days).size > 1); // 날짜가 바뀌면 문제도 바뀐다
assert.equal(dailyQuiz([], "2026-11-14", "white"), undefined);

let p = recordAnswer(EMPTY_PROGRESS, "2026-11-12", true, "암바");
assert.deepEqual(p, { lastDate: "2026-11-12", lastCorrect: true, lastAnswer: "암바", streak: 1, best: 1, played: 1, correct: 1 });
assert.equal(recordAnswer(p, "2026-11-12", false), p); // 하루 한 번만
p = recordAnswer(p, "2026-11-13", false);
assert.equal(p.streak, 2); assert.equal(p.correct, 1); // 틀려도 푼 날은 이어진다
p = recordAnswer(p, "2026-11-15", true);
assert.equal(p.streak, 1); assert.equal(p.best, 2); // 하루 건너뛰면 다시 1
assert.equal(currentStreak(p, "2026-11-16"), 1); // 어제 풀었으면 이어지는 중
assert.equal(currentStreak(p, "2026-11-17"), 0); // 이틀 전이면 끊김
assert.equal(recordAnswer(p, "2027-01-01", true).streak, 1);
assert.equal(recordAnswer(EMPTY_PROGRESS, "2026-11-20", true, "암바").lastAnswer, "암바");
assert.equal(recordAnswer({ ...p, lastDate: "2026-12-31" }, "2027-01-01", true).streak, 2); // 연말 경계

console.log("quiz: all checks passed");
