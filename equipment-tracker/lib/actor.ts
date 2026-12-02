import { db } from "./db";

/** MVP는 로그인이 없으므로 시드의 정비 담당자를 작업자로 기록한다. */
export async function getActor() {
  const u = await db.user.findFirst({ where: { role: "MAINT" }, orderBy: { id: "asc" } });
  if (!u) throw new Error("시드 데이터가 없습니다. npm run db:reset 을 실행하세요.");
  return u;
}
