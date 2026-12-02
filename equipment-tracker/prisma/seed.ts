import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { computeNextDue, resolveStatus } from "../lib/schedule";

const db = new PrismaClient();
const NOW = new Date();
const day = (n: number) => new Date(NOW.getTime() + n * 86400000);

// 모든 데이터는 가상입니다. 실제 인원·장비 정보를 넣지 마세요.
async function main() {
  await db.auditLog.deleteMany();
  await db.maintenanceLog.deleteMany();
  await db.fault.deleteMany();
  await db.inspectionAnswer.deleteMany();
  await db.inspection.deleteMany();
  await db.checklistItem.deleteMany();
  await db.checklistTemplate.deleteMany();
  await db.equipment.deleteMany();
  await db.user.deleteMany();
  await db.unit.deleteMany();

  const hq = await db.unit.create({ data: { name: "가상대대" } });
  const a = await db.unit.create({ data: { name: "A중대", parentId: hq.id } });
  const b = await db.unit.create({ data: { name: "B중대", parentId: hq.id } });

  const pw = await bcrypt.hash("demo1234!", 10);
  const mk = (loginId: string, name: string, rank: string, role: string, unitId: number) =>
    db.user.create({ data: { loginId, name, rank, role, unitId, pwHash: pw } });
  const admin = await mk("admin", "관리자", "군무원", "ADMIN", hq.id);
  const maint = await mk("maint", "김정비", "상병", "MAINT", a.id);
  const cmdr = await mk("cmdr", "이지휘", "대위", "COMMANDER", a.id);
  const user1 = await mk("user1", "박병사", "일병", "USER", a.id);
  await mk("user2", "최병사", "이병", "USER", b.id);

  const templates: Record<string, string[]> = {
    VEHICLE: ["엔진 오일 상태", "타이어 공기압·마모", "제동 장치", "냉각수", "등화 장치", "배터리", "외관·차체", "적재함·잠금장치"],
    COMM: ["외관 파손", "배터리 잔량", "안테나·커넥터", "송수신 시험", "암호장비 봉인"],
    CLOTHING: ["수량 확인", "오염·파손", "지퍼·단추"],
    OTHER: ["외관", "작동 시험", "연료·소모품"],
  };
  const names: Record<string, string> = { VEHICLE: "차량 점검표", COMM: "통신장비 점검표", CLOTHING: "피복 점검표", OTHER: "기타 장비 점검표" };
  for (const [category, items] of Object.entries(templates)) {
    await db.checklistTemplate.create({
      data: { category, name: names[category], items: { create: items.map((label, i) => ({ label, order: i + 1 })) } },
    });
  }

  type Seed = { assetNo: string; name: string; category: string; interval: number; unitId: number; lastAgo: number };
  const list: Seed[] = [
    { assetNo: "VH-0412", name: "1/4톤 차량", category: "VEHICLE", interval: 30, unitId: a.id, lastAgo: 31 },
    { assetNo: "VH-0230", name: "2.5톤 트럭", category: "VEHICLE", interval: 30, unitId: a.id, lastAgo: 26 },
    { assetNo: "VH-0301", name: "5톤 트럭", category: "VEHICLE", interval: 30, unitId: b.id, lastAgo: 10 },
    { assetNo: "RD-0087", name: "휴대용 무전기", category: "COMM", interval: 14, unitId: a.id, lastAgo: 13 },
    { assetNo: "RD-0102", name: "차량용 무전기", category: "COMM", interval: 14, unitId: a.id, lastAgo: 3 },
    { assetNo: "GN-0015", name: "발전기", category: "OTHER", interval: 21, unitId: a.id, lastAgo: 17 },
    { assetNo: "CL-0340", name: "방한복 세트", category: "CLOTHING", interval: 90, unitId: a.id, lastAgo: 83 },
    { assetNo: "CL-0341", name: "전투복 예비", category: "CLOTHING", interval: 90, unitId: b.id, lastAgo: 20 },
  ];
  const eq: Record<string, number> = {};
  for (const s of list) {
    const last = day(-s.lastAgo);
    const next = computeNextDue(last, s.interval);
    const e = await db.equipment.create({
      data: {
        assetNo: s.assetNo, name: s.name, category: s.category, unitId: s.unitId,
        inspectIntervalDays: s.interval, lastInspectedAt: last, nextDueAt: next,
        status: resolveStatus({ nextDueAt: next, now: NOW }),
      },
    });
    eq[s.assetNo] = e.id;
    await db.inspection.create({ data: { equipmentId: e.id, inspectorId: maint.id, performedAt: last, result: "PASS" } });
  }

  const faults = [
    { assetNo: "VH-0230", title: "제동 이상", status: "RECEIVED", ago: 1, assignee: null as number | null },
    { assetNo: "VH-0412", title: "타이어 마모", status: "RECEIVED", ago: 2, assignee: null },
    { assetNo: "GN-0015", title: "시동 불량", status: "REPAIRING", ago: 3, assignee: maint.id },
    { assetNo: "RD-0087", title: "배터리 소모 빠름", status: "REPAIRING", ago: 4, assignee: maint.id },
  ];
  for (const f of faults) {
    const created = await db.fault.create({
      data: { equipmentId: eq[f.assetNo], reporterId: user1.id, assigneeId: f.assignee, title: f.title, status: f.status, createdAt: day(-f.ago) },
    });
    if (f.assignee) await db.maintenanceLog.create({ data: { faultId: created.id, authorId: maint.id, content: "원인 점검 중" } });
    await db.equipment.update({ where: { id: eq[f.assetNo] }, data: { status: f.status === "REPAIRING" ? "REPAIRING" : "BROKEN" } });
  }

  console.log("seed 완료 — 계정: admin / maint / cmdr / user1 (비밀번호 demo1234!)", { admin: admin.id, cmdr: cmdr.id });
}

main().finally(() => db.$disconnect());
