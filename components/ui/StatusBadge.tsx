import type { LoadStatus } from "@/lib/calc";

const STATUS: Record<LoadStatus, { label: string; className: string }> = {
  deficit: { label: "Дефицит", className: "bg-status-deficit-soft text-status-deficit" },
  balance: { label: "Баланс", className: "bg-status-balance-soft text-status-balance" },
  reserve: { label: "Резерв", className: "bg-status-reserve-soft text-status-reserve" },
};

export function StatusBadge({ status }: { status: LoadStatus }) {
  const { label, className } = STATUS[status];
  return (
    <span
      data-status={status}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${className}`}
    >
      <span aria-hidden className="size-2 rounded-full bg-current" />
      {label}
    </span>
  );
}
