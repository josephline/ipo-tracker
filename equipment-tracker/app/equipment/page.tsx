import Link from "next/link";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { StatusChip } from "@/components/StatusChip";
import { CATEGORY_LABEL, CATEGORIES, type Category, type EquipmentStatus } from "@/lib/constants";
import { dueLabel } from "@/lib/schedule";
import { input, btn, btnLine, card } from "@/components/ui";

export const dynamic = "force-dynamic";
const TONE = { bad: "text-bad-strong font-bold", warn: "text-warn font-bold", ok: "text-ink-muted" } as const;

export default async function EquipmentList({ searchParams }: { searchParams: Promise<{ q?: string; cat?: string }> }) {
  const { q = "", cat = "" } = await searchParams;
  const now = new Date();
  const list = await db.equipment.findMany({
    where: {
      ...(cat ? { category: cat } : {}),
      ...(q ? { OR: [{ assetNo: { contains: q.toUpperCase() } }, { name: { contains: q } }] } : {}),
    },
    include: { unit: true },
    orderBy: { assetNo: "asc" },
  });
  return (
    <Shell active="equip">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-black text-navy">장비 목록</h1>
        <Link href="/equipment/new" className={btn}>장비 등록</Link>
      </div>
      <form className="mb-4 flex flex-wrap gap-2" role="search">
        <label className="sr-only" htmlFor="q">관리번호 또는 장비명</label>
        <input id="q" name="q" defaultValue={q} placeholder="관리번호·장비명 검색 (QR이 안 읽힐 때)" className={`${input} min-w-0 flex-1 sm:max-w-xs`} />
        <label className="sr-only" htmlFor="cat">분류</label>
        <select id="cat" name="cat" defaultValue={cat} className={`${input} w-28`}>
          <option value="">전체</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
        <button className={btnLine}>검색</button>
      </form>
      <ul className="grid gap-2">
        {list.map((e) => {
          const due = dueLabel(e.nextDueAt, now);
          return (
            <li key={e.id}>
              <Link href={`/equipment/${e.id}`} className={`${card} flex items-center gap-3 p-3 hover:bg-surface`}>
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-ink-muted">{e.assetNo} · {CATEGORY_LABEL[e.category as Category]} · {e.unit.name}</div>
                  <div className="truncate font-bold">{e.name}</div>
                </div>
                <span className={`text-xs ${TONE[due.tone]}`}>{due.text}</span>
                <StatusChip status={e.status as EquipmentStatus} />
              </Link>
            </li>
          );
        })}
        {!list.length && <li className="py-10 text-center text-ink-muted">검색 결과가 없습니다.</li>}
      </ul>
    </Shell>
  );
}
