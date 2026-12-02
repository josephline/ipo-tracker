"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getActor } from "@/lib/actor";
import { audit, syncEquipmentStatus } from "@/lib/status";
import { computeNextDue } from "@/lib/schedule";
import { CATEGORIES } from "@/lib/constants";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function createEquipment(formData: FormData) {
  const actor = await getActor();
  const assetNo = str(formData, "assetNo").toUpperCase();
  const name = str(formData, "name");
  const category = str(formData, "category");
  const unitId = Number(str(formData, "unitId"));
  const interval = Number(str(formData, "interval"));

  const back = (msg: string) => redirect(`/equipment/new?error=${encodeURIComponent(msg)}`);
  if (!assetNo || !name) back("관리번호와 장비명을 입력하세요.");
  if (!(CATEGORIES as readonly string[]).includes(category)) back("분류를 선택하세요.");
  if (!Number.isInteger(interval) || interval < 1 || interval > 730) back("점검 주기는 1~730일 사이의 정수여야 합니다.");
  if (await db.equipment.findUnique({ where: { assetNo } })) back("이미 등록된 관리번호입니다.");
  if (!(await db.unit.findUnique({ where: { id: unitId } }))) back("소속 부대를 선택하세요.");

  const eq = await db.equipment.create({
    data: { assetNo, name, category, unitId, inspectIntervalDays: interval, nextDueAt: new Date() },
  });
  await audit(actor.id, "CREATE", "Equipment", eq.id, { assetNo, name });
  revalidatePath("/", "layout");
  redirect(`/equipment/${eq.id}`);
}

export async function submitInspection(equipmentId: number, formData: FormData) {
  const actor = await getActor();
  const eq = await db.equipment.findUniqueOrThrow({ where: { id: equipmentId } });
  const tpl = await db.checklistTemplate.findUnique({ where: { category: eq.category }, include: { items: { orderBy: { order: "asc" } } } });
  if (!tpl) throw new Error("점검 템플릿이 없습니다.");

  const answers = tpl.items.map((it) => {
    const v = str(formData, `item-${it.id}`);
    if (v !== "ok" && v !== "bad") throw new Error(`'${it.label}' 항목을 선택하세요.`);
    return { itemId: it.id, label: it.label, ok: v === "ok", note: str(formData, `note-${it.id}`) || null };
  });
  const bad = answers.filter((a) => !a.ok);
  const now = new Date();

  const insp = await db.inspection.create({
    data: {
      equipmentId, inspectorId: actor.id, performedAt: now,
      result: bad.length ? "FAIL" : "PASS", note: str(formData, "note") || null,
      answers: { create: answers.map((a) => ({ itemId: a.itemId, ok: a.ok, note: a.note })) },
    },
  });
  await db.equipment.update({
    where: { id: equipmentId },
    data: { lastInspectedAt: now, nextDueAt: computeNextDue(now, eq.inspectIntervalDays) },
  });
  if (bad.length) {
    const names = bad.slice(0, 2).map((b) => b.label).join(", ") + (bad.length > 2 ? ` 외 ${bad.length - 2}건` : "");
    await db.fault.create({
      data: { equipmentId, reporterId: actor.id, title: `점검 이상: ${names}`, description: bad.map((b) => `${b.label}${b.note ? ` - ${b.note}` : ""}`).join("\n") },
    });
  }
  await syncEquipmentStatus(equipmentId);
  await audit(actor.id, "INSPECT", "Inspection", insp.id, { result: insp.result });
  revalidatePath("/", "layout");
  redirect(`/equipment/${equipmentId}`);
}

export async function reportFault(equipmentId: number, formData: FormData) {
  const actor = await getActor();
  const title = str(formData, "title");
  if (!title) redirect(`/equipment/${equipmentId}/fault?error=${encodeURIComponent("고장 내용을 입력하세요.")}`);
  const f = await db.fault.create({
    data: { equipmentId, reporterId: actor.id, title, description: str(formData, "description") || null },
  });
  await syncEquipmentStatus(equipmentId);
  await audit(actor.id, "CREATE", "Fault", f.id, { title });
  revalidatePath("/", "layout");
  redirect("/faults");
}

const NEXT: Record<string, string> = { RECEIVED: "ASSIGNED", ASSIGNED: "REPAIRING", REPAIRING: "DONE" };

export async function advanceFault(faultId: number, formData: FormData) {
  const actor = await getActor();
  const fault = await db.fault.findUniqueOrThrow({ where: { id: faultId } });
  const next = NEXT[fault.status];
  if (!next) return;
  const memo = str(formData, "memo");

  await db.fault.update({
    where: { id: faultId },
    data: {
      status: next,
      assigneeId: fault.assigneeId ?? actor.id,
      closedAt: next === "DONE" ? new Date() : null,
    },
  });
  if (memo) await db.maintenanceLog.create({ data: { faultId, authorId: actor.id, content: memo } });
  await syncEquipmentStatus(fault.equipmentId);
  await audit(actor.id, "ADVANCE", "Fault", faultId, { from: fault.status, to: next });
  revalidatePath("/", "layout");
  redirect("/faults");
}
