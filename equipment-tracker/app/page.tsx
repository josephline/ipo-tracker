import Link from "next/link";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { StatusChip } from "@/components/StatusChip";
import { CATEGORY_LABEL, type Category, type EquipmentStatus } from "@/lib/constants";
import { dueLabel, daysUntil } from "@/lib/schedule";
import { fmtDate } from "@/lib/format";
import { card } from "@/components/ui";

export const dynamic = "force-dynamic";
const TONE = { bad: "text-bad-strong font-bold", warn: "text-warn font-bold", ok: "text-ink-muted" } as const;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ cat?: string }> }) {
  const { cat } = await searchParams;
  const now = new Date();
  const [all, openFaults] = await Promise.all([
    db.equipment.findMany({ orderBy: { nextDueAt: "asc" } }),
    db.fault.count({ where: { status: { not: "DONE" } } }),
  ]);
  const equipment = cat ? all.filter((e) => e.category === cat) : all;

  const total = equipment.length;
  const overdue = equipment.filter((e) => daysUntil(e.nextDueAt, now) < 0).length;
  const running = equipment.filter((e) => e.status === "NORMAL" || e.status === "DUE").length;
  const rate = total ? Math.round(((total - overdue) / total) * 100) : 0;
  const C = 2 * Math.PI * 30;
  const chip = (active: boolean) => `rounded-full px-3 py-1.5 ${active ? "bg-navy text-white" : "border border-[#C6D0E4] bg-white text-ink-muted"}`;

  return (
    <Shell active="dash">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-navy">장비 점검 현황</h1>
        <div className="flex flex-wrap gap-2 text-xs font-medium">
          <Link href="/" className={chip(!cat)}>전체</Link>
          {(["VEHICLE", "COMM", "CLOTHING", "OTHER"] as Category[]).map((c) => (
            <Link key={c} href={`/?cat=${c}`} className={chip(cat === c)}>{CATEGORY_LABEL[c]}</Link>
          ))}
        </div>
      </div>

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <div className={`${card} flex items-center gap-4 p-4`}>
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
        <div className={`${card} p-4`}>
          <div className="text-xs text-ink-muted">가동 중</div>
          <div className="mt-1 text-3xl font-black text-navy">{running}<span className="text-sm text-ink-muted"> / {total}</span></div>
        </div>
        <Link href="/faults" className={`${card} p-4 hover:bg-surface`}>
          <div className="text-xs text-ink-muted">미처리 고장</div>
          <div className="mt-1 text-3xl font-black text-bad-strong">{openFaults}<span className="text-sm text-ink-muted"> 건</span></div>
        </Link>
      </div>

      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[560px] text-[13px]">
          <thead className="bg-surface text-left text-[11px] font-bold text-ink-muted">
            <tr><th className="px-4 py-2.5">관리번호</th><th className="px-2">장비명</th><th className="px-2">분류</th><th className="px-2">다음 점검</th><th className="px-2">기한</th><th className="px-4 text-right">상태</th></tr>
          </thead>
          <tbody>
            {equipment.map((e) => {
              const due = dueLabel(e.nextDueAt, now);
              return (
                <tr key={e.id} className="border-t border-[#EEF2F9]">
                  <td className="px-4 py-3"><Link className="font-medium text-brand hover:underline" href={`/equipment/${e.id}`}>{e.assetNo}</Link></td>
                  <td className="px-2 font-medium">{e.name}</td>
                  <td className="px-2">{CATEGORY_LABEL[e.category as Category]}</td>
                  <td className="px-2">{fmtDate(e.nextDueAt)}</td>
                  <td className={`px-2 ${TONE[due.tone]}`}>{due.text}</td>
                  <td className="px-4 text-right"><StatusChip status={e.status as EquipmentStatus} /></td>
                </tr>
              );
            })}
            {!equipment.length && <tr><td colSpan={6} className="px-4 py-8 text-center text-ink-muted">해당 분류의 장비가 없습니다.</td></tr>}
          </tbody>
        </table>
      </div>
    </Shell>
  );
}
