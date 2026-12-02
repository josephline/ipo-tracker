import Link from "next/link";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { advanceFault } from "@/app/actions";
import { FAULT_LABEL, type FaultStatus } from "@/lib/constants";
import { fmtDate } from "@/lib/format";
import { input, btn, card } from "@/components/ui";

export const dynamic = "force-dynamic";
const COLS: FaultStatus[] = ["RECEIVED", "ASSIGNED", "REPAIRING"];
const ACTION: Record<string, string> = { RECEIVED: "담당 배정", ASSIGNED: "정비 시작", REPAIRING: "정비 완료" };
const HEAD: Record<string, string> = { RECEIVED: "text-bad", ASSIGNED: "text-warn", REPAIRING: "text-brand-ink" };

export default async function Faults() {
  const faults = await db.fault.findMany({
    where: { status: { not: "DONE" } },
    include: { equipment: true, assignee: true, logs: { orderBy: { createdAt: "desc" }, take: 1 } },
    orderBy: { createdAt: "asc" },
  });
  return (
    <Shell active="fault">
      <h1 className="mb-4 text-xl font-black text-navy">고장·정비 처리</h1>
      <div className="grid gap-4 lg:grid-cols-3">
        {COLS.map((s) => {
          const items = faults.filter((f) => f.status === s);
          return (
            <section key={s} aria-labelledby={`h-${s}`}>
              <h2 id={`h-${s}`} className={`mb-2 text-sm font-black ${HEAD[s]}`}>{FAULT_LABEL[s]} · {items.length}건</h2>
              <ul className="grid gap-2">
                {items.map((f) => (
                  <li key={f.id} className={`${card} p-3`}>
                    <Link href={`/equipment/${f.equipmentId}`} className="text-xs text-brand hover:underline">{f.equipment.assetNo} · {f.equipment.name}</Link>
                    <div className="mt-0.5 font-bold">{f.title}</div>
                    <div className="mt-0.5 text-xs text-ink-muted">접수 {fmtDate(f.createdAt)}{f.assignee ? ` · 담당 ${f.assignee.name}` : ""}</div>
                    {f.logs[0] && <div className="mt-1 text-xs text-ink-muted">최근 메모: {f.logs[0].content}</div>}
                    <form action={advanceFault.bind(null, f.id)} className="mt-3 flex gap-2">
                      <label className="sr-only" htmlFor={`memo-${f.id}`}>처리 메모</label>
                      <input id={`memo-${f.id}`} name="memo" placeholder="처리 메모 (선택)" className={`${input} min-w-0 flex-1`} />
                      <button className={`${btn} shrink-0 px-3`}>{ACTION[s]}</button>
                    </form>
                  </li>
                ))}
                {!items.length && <li className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-ink-muted">없음</li>}
              </ul>
            </section>
          );
        })}
      </div>
    </Shell>
  );
}
