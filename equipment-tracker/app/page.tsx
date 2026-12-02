import { db } from "@/lib/db";
import { Rail } from "@/components/Rail";
import { StatusChip } from "@/components/StatusChip";
import { CATEGORY_LABEL, type Category, type EquipmentStatus } from "@/lib/constants";
import { dueLabel } from "@/lib/schedule";

export const dynamic = "force-dynamic";

const TONE = { bad: "text-bad-strong font-bold", warn: "text-warn font-bold", ok: "text-ink-muted" } as const;

export default async function Dashboard() {
  const now = new Date();
  const [equipment, openFaults] = await Promise.all([
    db.equipment.findMany({ orderBy: { nextDueAt: "asc" } }),
    db.fault.count({ where: { status: { not: "DONE" } } }),
  ]);

  const total = equipment.length;
  const overdue = equipment.filter((e) => e.nextDueAt < now).length;
  const running = equipment.filter((e) => e.status === "NORMAL" || e.status === "DUE").length;
  const rate = total ? Math.round(((total - overdue) / total) * 100) : 0;
  const C = 2 * Math.PI * 30;

  return (
    <div className="flex min-h-screen">
      <Rail />
      <main className="min-w-0 flex-1 p-4 md:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-black text-navy">장비 점검 현황</h1>
          <div className="flex gap-2 text-xs font-medium">
            <span className="rounded-full bg-navy px-3 py-1.5 text-white">전체</span>
            {(["VEHICLE", "COMM", "CLOTHING"] as Category[]).map((c) => (
              <span key={c} className="rounded-full border border-[#C6D0E4] bg-white px-3 py-1.5 text-ink-muted">{CATEGORY_LABEL[c]}</span>
            ))}
          </div>
        </div>

        <div className="mb-4 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-4 rounded-xl border border-line bg-white p-4">
            <svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label={`점검 이행률 ${rate}퍼센트`}>
              <circle cx="38" cy="38" r="30" fill="none" stroke="#E3E9F5" strokeWidth="10" />
              <circle cx="38" cy="38" r="30" fill="none" stroke="#2457C5" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={`${(C * rate) / 100} ${C}`} transform="rotate(-90 38 38)" />
              <text x="38" y="43" textAnchor="middle" fontSize="16" fontWeight="900" fill="#14284B">{rate}%</text>
            </svg>
            <div>
              <div className="text-xs text-ink-muted">점검 이행률</div>
              <div className="mt-0.5 text-[13px] font-bold">{total - overdue} / {total} 대</div>
            </div>
          </div>
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="text-xs text-ink-muted">가동 중</div>
            <div className="mt-1 text-3xl font-black text-navy">{running}<span className="text-sm text-ink-muted"> / {total}</span></div>
          </div>
          <div className="rounded-xl border border-line bg-white p-4">
            <div className="text-xs text-ink-muted">미처리 고장</div>
            <div className="mt-1 text-3xl font-black text-bad-strong">{openFaults}<span className="text-sm text-ink-muted"> 건</span></div>
          </div>
        </div>

        <div className="overflow-x-auto rounded-xl border border-line bg-white">
          <table className="w-full min-w-[560px] text-[13px]">
            <thead className="bg-surface text-left text-[11px] font-bold text-ink-muted">
              <tr>
                <th className="px-4 py-2.5">관리번호</th><th className="px-2">장비명</th><th className="px-2">분류</th>
                <th className="px-2">다음 점검</th><th className="px-2">기한</th><th className="px-4 text-right">상태</th>
              </tr>
            </thead>
            <tbody>
              {equipment.map((e) => {
                const due = dueLabel(e.nextDueAt, now);
                return (
                  <tr key={e.id} className="border-t border-[#EEF2F9]">
                    <td className="px-4 py-3 text-ink-muted">{e.assetNo}</td>
                    <td className="px-2 font-medium">{e.name}</td>
                    <td className="px-2">{CATEGORY_LABEL[e.category as Category]}</td>
                    <td className="px-2">{`${String(e.nextDueAt.getMonth() + 1).padStart(2, "0")}.${String(e.nextDueAt.getDate()).padStart(2, "0")}`}</td>
                    <td className={`px-2 ${TONE[due.tone]}`}>{due.text}</td>
                    <td className="px-4 text-right"><StatusChip status={e.status as EquipmentStatus} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
}
