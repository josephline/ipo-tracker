const DAY = 24 * 60 * 60 * 1000;

/** 점검 완료 시 다음 점검 기한을 계산한다 (점검일 + 주기) */
export function computeNextDue(performedAt: Date, intervalDays: number): Date {
  if (!Number.isInteger(intervalDays) || intervalDays <= 0) {
    throw new Error("점검 주기는 1 이상의 정수여야 합니다.");
  }
  return new Date(performedAt.getTime() + intervalDays * DAY);
}

/** 기준일(자정)로 환산한 남은 일수. 양수=남음, 0=오늘, 음수=초과 */
export function daysUntil(due: Date, now: Date): number {
  const d = Date.UTC(due.getFullYear(), due.getMonth(), due.getDate());
  const n = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((d - n) / DAY);
}

export type DueLabel = { text: string; tone: "bad" | "warn" | "ok" };

export function dueLabel(due: Date, now: Date): DueLabel {
  const d = daysUntil(due, now);
  if (d < 0) return { text: `초과 ${-d}일`, tone: "bad" };
  if (d === 0) return { text: "오늘 마감", tone: "warn" };
  if (d <= 3) return { text: `D-${d}`, tone: "warn" };
  return { text: `D-${d}`, tone: "ok" };
}

/**
 * 장비 상태 결정: 고장·정비중은 점검 기한보다 우선한다.
 * 열린 고장이 없고 기한이 지났으면 DUE, 아니면 NORMAL.
 */
export function resolveStatus(opts: {
  openFaultStatus?: "RECEIVED" | "ASSIGNED" | "REPAIRING" | null;
  nextDueAt: Date;
  now: Date;
}): "NORMAL" | "DUE" | "BROKEN" | "REPAIRING" {
  const { openFaultStatus, nextDueAt, now } = opts;
  if (openFaultStatus === "REPAIRING") return "REPAIRING";
  if (openFaultStatus === "RECEIVED" || openFaultStatus === "ASSIGNED") return "BROKEN";
  return daysUntil(nextDueAt, now) < 0 ? "DUE" : "NORMAL";
}
