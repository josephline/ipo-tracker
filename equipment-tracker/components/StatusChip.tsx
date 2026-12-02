import { STATUS_LABEL, type EquipmentStatus } from "@/lib/constants";

const STYLE: Record<EquipmentStatus, string> = {
  NORMAL: "bg-ok-soft text-ok",
  DUE: "bg-bad-soft text-bad",
  BROKEN: "bg-bad-soft text-bad",
  REPAIRING: "bg-brand-soft text-brand-ink",
};

export function StatusChip({ status }: { status: EquipmentStatus }) {
  return (
    <span className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}
