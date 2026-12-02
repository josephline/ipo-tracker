import { db } from "@/lib/db";
import { FAULT_LABEL, type FaultStatus } from "@/lib/constants";

const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;

export async function GET() {
  const [insp, faults] = await Promise.all([
    db.inspection.findMany({ orderBy: { performedAt: "desc" }, include: { equipment: true, inspector: true } }),
    db.fault.findMany({ orderBy: { createdAt: "desc" }, include: { equipment: true } }),
  ]);
  const rows: unknown[][] = [["구분", "일시", "관리번호", "장비", "내용", "상태/결과"]];
  for (const i of insp) rows.push(["점검", i.performedAt.toISOString(), i.equipment.assetNo, i.equipment.name, i.inspector.name, i.result === "PASS" ? "이상 없음" : "이상 있음"]);
  for (const f of faults) rows.push(["고장", f.createdAt.toISOString(), f.equipment.assetNo, f.equipment.name, f.title, FAULT_LABEL[f.status as FaultStatus]]);
  const csv = "﻿" + rows.map((r) => r.map(esc).join(",")).join("\r\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="history.csv"' } });
}
