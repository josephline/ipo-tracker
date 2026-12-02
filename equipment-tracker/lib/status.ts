import { db } from "./db";
import { resolveStatus } from "./schedule";

/** 열린 고장과 점검 기한을 바탕으로 장비 상태를 다시 계산해 저장한다. */
export async function syncEquipmentStatus(equipmentId: number) {
  const eq = await db.equipment.findUniqueOrThrow({ where: { id: equipmentId } });
  const open = await db.fault.findMany({ where: { equipmentId, status: { not: "DONE" } }, select: { status: true } });
  const openFaultStatus = open.some((f) => f.status === "REPAIRING")
    ? "REPAIRING"
    : open.length
      ? "RECEIVED"
      : null;
  const status = resolveStatus({ openFaultStatus, nextDueAt: eq.nextDueAt, now: new Date() });
  if (status !== eq.status) await db.equipment.update({ where: { id: equipmentId }, data: { status } });
}

export async function audit(userId: number, action: string, entity: string, entityId: number, after?: unknown) {
  await db.auditLog.create({ data: { userId, action, entity, entityId, after: after ? JSON.stringify(after) : null } });
}
