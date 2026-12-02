import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { FAULT_LABEL, type FaultStatus } from "@/lib/constants";
import { fmtDateTime } from "@/lib/format";
import { btnLine, card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function History() {
  const [insp, faults] = await Promise.all([
    db.inspection.findMany({ orderBy: { performedAt: "desc" }, take: 30, include: { equipment: true, inspector: true } }),
    db.fault.findMany({ orderBy: { createdAt: "desc" }, take: 30, include: { equipment: true } }),
  ]);
  const th = "px-4 py-2.5";
  return (
    <Shell active="history">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-navy">정비 이력</h1>
        <a href="/api/history" className={btnLine}>CSV 내보내기</a>
      </div>
      <h2 className="mb-2 font-bold">최근 점검</h2>
      <div className={`${card} mb-6 overflow-x-auto`}>
        <table className="w-full min-w-[520px] text-[13px]">
          <thead className="bg-surface text-left text-[11px] font-bold text-ink-muted"><tr><th className={th}>일시</th><th>장비</th><th>점검자</th><th className="px-4 text-right">결과</th></tr></thead>
          <tbody>{insp.map((i) => (
            <tr key={i.id} className="border-t border-[#EEF2F9]">
              <td className="px-4 py-2.5">{fmtDateTime(i.performedAt)}</td><td>{i.equipment.assetNo} {i.equipment.name}</td><td>{i.inspector.name}</td>
              <td className={`px-4 text-right font-bold ${i.result === "PASS" ? "text-ok" : "text-bad"}`}>{i.result === "PASS" ? "이상 없음" : "이상 있음"}</td>
            </tr>))}</tbody>
        </table>
      </div>
      <h2 className="mb-2 font-bold">고장·정비</h2>
      <div className={`${card} overflow-x-auto`}>
        <table className="w-full min-w-[520px] text-[13px]">
          <thead className="bg-surface text-left text-[11px] font-bold text-ink-muted"><tr><th className={th}>접수</th><th>장비</th><th>내용</th><th className="px-4 text-right">상태</th></tr></thead>
          <tbody>{faults.map((f) => (
            <tr key={f.id} className="border-t border-[#EEF2F9]">
              <td className="px-4 py-2.5">{fmtDateTime(f.createdAt)}</td><td>{f.equipment.assetNo}</td><td>{f.title}</td>
              <td className={`px-4 text-right font-bold ${f.status === "DONE" ? "text-ok" : "text-bad"}`}>{FAULT_LABEL[f.status as FaultStatus]}</td>
            </tr>))}</tbody>
        </table>
      </div>
    </Shell>
  );
}
