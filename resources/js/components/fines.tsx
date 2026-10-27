import { peso } from "@/components/shared";
import type { FineSummary } from "@/types";

export function FineTotals({ summary }: { summary: FineSummary }) {
    return (
        <dl className="grid grid-cols-3 divide-x overflow-hidden rounded-xl border bg-white">
            {(
                [
                    ["Unpaid fines", peso(summary.unpaid_total)],
                    ["Students with unpaid fines", summary.unpaid_students],
                    ["Collected", peso(summary.paid_total)],
                ] as const
            ).map(([name, value]) => (
                <div key={name} className="min-w-0 p-3 sm:p-6">
                    <dt className="text-xs text-muted-foreground sm:text-sm">
                        {name}
                    </dt>
                    <dd className="mt-1 text-base font-semibold tracking-tight break-words text-ccs-green-deep tabular-nums sm:text-3xl">
                        {value}
                    </dd>
                </div>
            ))}
        </dl>
    );
}
