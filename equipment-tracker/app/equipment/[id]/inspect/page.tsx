import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { submitInspection } from "@/app/actions";
import { input, btn, card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Inspect({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const e = await db.equipment.findUnique({ where: { id } });
  if (!e) notFound();
  const tpl = await db.checklistTemplate.findUnique({ where: { category: e.category }, include: { items: { orderBy: { order: "asc" } } } });
  if (!tpl) notFound();

  return (
    <Shell active="equip">
      <Link href={`/equipment/${e.id}`} className="mb-3 inline-block text-sm text-brand hover:underline">← {e.name}</Link>
      <h1 className="text-xl font-black text-navy">{tpl.name}</h1>
      <p className="mb-4 text-sm text-ink-muted">{e.assetNo} · 모든 항목에 정상 또는 이상을 선택하세요. 이상 항목이 있으면 고장이 자동 접수됩니다.</p>
      <form action={submitInspection.bind(null, e.id)} className="grid max-w-2xl gap-3">
        {tpl.items.map((it) => (
          <fieldset key={it.id} className={`${card} p-3`}>
            <legend className="sr-only">{it.label}</legend>
            <div className="flex items-center gap-2">
              <div className="flex-1 font-bold">{it.label}</div>
              <label>
                <input type="radio" name={`item-${it.id}`} value="ok" required className="peer sr-only" />
                <span className="flex h-12 w-20 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6D0E4] text-sm font-bold text-ink-muted peer-checked:border-ok peer-checked:bg-ok-soft peer-checked:text-ok peer-focus-visible:ring-2 peer-focus-visible:ring-brand">정상</span>
              </label>
              <label>
                <input type="radio" name={`item-${it.id}`} value="bad" required className="peer sr-only" />
                <span className="flex h-12 w-20 cursor-pointer items-center justify-center rounded-xl border-2 border-[#C6D0E4] text-sm font-bold text-ink-muted peer-checked:border-bad-strong peer-checked:bg-bad-strong peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-brand">이상</span>
              </label>
            </div>
            <label className="sr-only" htmlFor={`note-${it.id}`}>{it.label} 메모</label>
            <input id={`note-${it.id}`} name={`note-${it.id}`} placeholder="이상 시 상태 메모 (선택)" className={`${input} mt-2`} />
          </fieldset>
        ))}
        <div>
          <label htmlFor="note" className="mb-1 block text-xs font-bold text-ink-muted">종합 의견 (선택)</label>
          <input id="note" name="note" className={input} />
        </div>
        <button className={`${btn} h-14 text-base`}>점검 완료</button>
      </form>
    </Shell>
  );
}
