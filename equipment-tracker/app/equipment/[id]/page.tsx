import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { StatusChip } from "@/components/StatusChip";
import { CATEGORY_LABEL, FAULT_LABEL, type Category, type EquipmentStatus, type FaultStatus } from "@/lib/constants";
import { dueLabel } from "@/lib/schedule";
import { fmtDate, fmtDateTime } from "@/lib/format";
import { btn, btnGhost, card } from "@/components/ui";

export const dynamic = "force-dynamic";
const TONE = { bad: "text-bad-strong font-bold", warn: "text-warn font-bold", ok: "text-ink" } as const;

export default async function EquipmentDetail({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const e = await db.equipment.findUnique({
    where: { id },
    include: {
      unit: true,
      inspections: { orderBy: { performedAt: "desc" }, take: 5, include: { inspector: true } },
      faults: { orderBy: { createdAt: "desc" }, take: 5 },
    },
  });
  if (!e) notFound();
  const due = dueLabel(e.nextDueAt, new Date());
  const row = "flex justify-between border-b border-[#EEF2F9] py-2.5 text-sm last:border-0";

  return (
    <Shell active="equip">
      <Link href="/equipment" className="mb-3 inline-block text-sm text-brand hover:underline">← 장비 목록</Link>
      <div className="grid max-w-3xl gap-4 md:grid-cols-[1fr_180px]">
        <section className={`${card} p-5`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-xs text-ink-muted">{e.assetNo} · {CATEGORY_LABEL[e.category as Category]}</div>
              <h1 className="text-2xl font-black text-navy">{e.name}</h1>
            </div>
            <StatusChip status={e.status as EquipmentStatus} />
          </div>
          <div className="mt-3">
            <div className={row}><span className="text-ink-muted">소속</span><b>{e.unit.name}</b></div>
            <div className={row}><span className="text-ink-muted">최근 점검</span><b>{e.lastInspectedAt ? fmtDate(e.lastInspectedAt) : "없음"}</b></div>
            <div className={row}><span className="text-ink-muted">다음 점검</span><b className={TONE[due.tone]}>{fmtDate(e.nextDueAt)} ({due.text})</b></div>
            <div className={row}><span className="text-ink-muted">점검 주기</span><b>{e.inspectIntervalDays}일</b></div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <Link href={`/equipment/${e.id}/inspect`} className={btn}>점검 시작</Link>
            <Link href={`/equipment/${e.id}/fault`} className={btnGhost}>고장 접수</Link>
          </div>
        </section>
        <section className={`${card} flex flex-col items-center p-4`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/api/qr/${e.id}`} alt={`${e.assetNo} QR 코드`} width={148} height={148} />
          <p className="mt-2 text-center text-xs text-ink-muted">스마트폰 카메라로 스캔하면<br />이 화면이 열립니다</p>
        </section>
      </div>

      <div className="mt-4 grid max-w-3xl gap-4 md:grid-cols-2">
        <section className={`${card} p-4`}>
          <h2 className="mb-2 font-bold">점검 이력</h2>
          <ul className="text-sm">
            {e.inspections.map((i) => (
              <li key={i.id} className="flex justify-between border-b border-[#EEF2F9] py-2 last:border-0">
                <span>{fmtDateTime(i.performedAt)} · {i.inspector.rank} {i.inspector.name}</span>
                <b className={i.result === "PASS" ? "text-ok" : "text-bad"}>{i.result === "PASS" ? "이상 없음" : "이상 있음"}</b>
              </li>
            ))}
            {!e.inspections.length && <li className="py-2 text-ink-muted">이력이 없습니다.</li>}
          </ul>
        </section>
        <section className={`${card} p-4`}>
          <h2 className="mb-2 font-bold">고장·정비 이력</h2>
          <ul className="text-sm">
            {e.faults.map((f) => (
              <li key={f.id} className="flex justify-between gap-2 border-b border-[#EEF2F9] py-2 last:border-0">
                <span className="min-w-0 truncate">{fmtDate(f.createdAt)} · {f.title}</span>
                <b className={f.status === "DONE" ? "text-ok" : "text-bad"}>{FAULT_LABEL[f.status as FaultStatus]}</b>
              </li>
            ))}
            {!e.faults.length && <li className="py-2 text-ink-muted">이력이 없습니다.</li>}
          </ul>
        </section>
      </div>
    </Shell>
  );
}
