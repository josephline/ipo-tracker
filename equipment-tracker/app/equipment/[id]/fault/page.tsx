import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Shell } from "@/components/Shell";
import { reportFault } from "@/app/actions";
import { input, btnGhost, card } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function FaultForm({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ error?: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const { error } = await searchParams;
  const e = await db.equipment.findUnique({ where: { id } });
  if (!e) notFound();
  return (
    <Shell active="equip">
      <Link href={`/equipment/${e.id}`} className="mb-3 inline-block text-sm text-brand hover:underline">← {e.name}</Link>
      <h1 className="mb-4 text-xl font-black text-navy">고장 접수 · {e.assetNo}</h1>
      {error && <p role="alert" className="mb-3 rounded-lg bg-bad-soft p-3 text-sm font-medium text-bad">{error}</p>}
      <form action={reportFault.bind(null, e.id)} className={`${card} grid max-w-lg gap-4 p-5`}>
        <div><label htmlFor="title" className="mb-1 block text-xs font-bold text-ink-muted">고장 내용 (한 줄)</label><input id="title" name="title" required maxLength={100} placeholder="예: 제동 시 소음 발생" className={input} /></div>
        <div><label htmlFor="description" className="mb-1 block text-xs font-bold text-ink-muted">상세 (선택)</label><textarea id="description" name="description" rows={4} maxLength={1000} className={`${input} h-auto py-2`} /></div>
        <button className={btnGhost}>고장 접수</button>
      </form>
    </Shell>
  );
}
