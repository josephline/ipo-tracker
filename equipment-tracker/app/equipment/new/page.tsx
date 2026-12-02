import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { createEquipment } from "@/app/actions";
import { CATEGORY_LABEL, CATEGORIES } from "@/lib/constants";
import { input, btn, card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function NewEquipment({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  const units = await db.unit.findMany({ orderBy: { id: "asc" } });
  return (
    <Shell active="equip">
      <h1 className="mb-4 text-xl font-black text-navy">장비 등록</h1>
      {error && <p role="alert" className="mb-3 rounded-lg bg-bad-soft p-3 text-sm font-medium text-bad">{error}</p>}
      <form action={createEquipment} className={`${card} grid max-w-lg gap-4 p-5`}>
        <div><label htmlFor="assetNo" className="mb-1 block text-xs font-bold text-ink-muted">관리번호</label><input id="assetNo" name="assetNo" required placeholder="예: VH-0500" className={input} /></div>
        <div><label htmlFor="name" className="mb-1 block text-xs font-bold text-ink-muted">장비명</label><input id="name" name="name" required className={input} /></div>
        <div><label htmlFor="category" className="mb-1 block text-xs font-bold text-ink-muted">분류</label>
          <select id="category" name="category" className={input}>{CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}</select></div>
        <div><label htmlFor="unitId" className="mb-1 block text-xs font-bold text-ink-muted">소속 부대</label>
          <select id="unitId" name="unitId" className={input}>{units.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div>
        <div><label htmlFor="interval" className="mb-1 block text-xs font-bold text-ink-muted">점검 주기 (일)</label><input id="interval" name="interval" type="number" min={1} max={730} defaultValue={30} required className={input} /></div>
        <button className={btn}>등록</button>
      </form>
    </Shell>
  );
}
