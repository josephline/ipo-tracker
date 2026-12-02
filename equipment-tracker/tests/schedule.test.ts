import { describe, it, expect } from "vitest";
import { computeNextDue, daysUntil, dueLabel, resolveStatus } from "../lib/schedule";

const now = new Date(2026, 11, 2, 10, 0, 0); // 2026-12-02

describe("점검 주기 계산", () => {
  it("점검일 + 주기 = 다음 기한", () => {
    const next = computeNextDue(new Date(2026, 10, 1), 30);
    expect(next.getTime()).toBe(new Date(2026, 10, 1).getTime() + 30 * 86400000);
  });
  it("잘못된 주기는 거부한다", () => {
    expect(() => computeNextDue(now, 0)).toThrow();
    expect(() => computeNextDue(now, 1.5)).toThrow();
  });
  it("남은 일수와 라벨", () => {
    expect(daysUntil(new Date(2026, 11, 1), now)).toBe(-1);
    expect(dueLabel(new Date(2026, 11, 1), now)).toEqual({ text: "초과 1일", tone: "bad" });
    expect(dueLabel(new Date(2026, 11, 2), now).text).toBe("오늘 마감");
    expect(dueLabel(new Date(2026, 11, 4), now)).toEqual({ text: "D-2", tone: "warn" });
    expect(dueLabel(new Date(2026, 11, 9), now)).toEqual({ text: "D-7", tone: "ok" });
  });
});

describe("장비 상태 결정", () => {
  const future = new Date(2026, 11, 20);
  const past = new Date(2026, 11, 1);
  it("고장·정비중이 점검 기한보다 우선", () => {
    expect(resolveStatus({ openFaultStatus: "RECEIVED", nextDueAt: future, now })).toBe("BROKEN");
    expect(resolveStatus({ openFaultStatus: "ASSIGNED", nextDueAt: past, now })).toBe("BROKEN");
    expect(resolveStatus({ openFaultStatus: "REPAIRING", nextDueAt: past, now })).toBe("REPAIRING");
  });
  it("열린 고장이 없으면 기한으로 판단", () => {
    expect(resolveStatus({ nextDueAt: past, now })).toBe("DUE");
    expect(resolveStatus({ nextDueAt: future, now })).toBe("NORMAL");
  });
});
