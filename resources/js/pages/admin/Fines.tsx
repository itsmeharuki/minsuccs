import { Link } from "@inertiajs/react";
import { Pencil, Plus } from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import {
    date,
    Empty,
    PageHeader,
    Pager,
    Panel,
    peso,
    SearchBox,
    StatusBadge,
} from "@/components/shared";
import { Button } from "@/components/ui/button";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { FineTotals } from "@/components/fines";
import type { FineRow, FineSummary, Pagination } from "@/types";
export default function Fines({
    fines,
    summary,
    search,
    status,
}: {
    fines: Pagination<FineRow>;
    summary: FineSummary;
    search: string;
    status: string;
}) {
    return (
        <PortalLayout section="fines">
            <div className="mb-8">
                <PageHeader
                    title="Fines"
                    text="Record student fines and mark them paid or waived. Students see only their own fines."
                >
                    <Button asChild>
                        <Link href="/admin/fines/create">
                            <Plus />
                            Record fine
                        </Link>
                    </Button>
                </PageHeader>
            </div>
            <div className="grid gap-6">
                <FineTotals summary={summary} />
                <SearchBox action="/admin/fines" initial={search}>
                    <NativeSelect
                        name="status"
                        aria-label="Filter fine status"
                        defaultValue={status}
                        className="h-10 bg-white"
                        wrapperClassName="sm:w-44"
                    >
                        <NativeSelectOption value="">
                            All statuses
                        </NativeSelectOption>
                        <NativeSelectOption value="unpaid">
                            Unpaid
                        </NativeSelectOption>
                        <NativeSelectOption value="paid">
                            Paid
                        </NativeSelectOption>
                        <NativeSelectOption value="waived">
                            Waived
                        </NativeSelectOption>
                    </NativeSelect>
                </SearchBox>
                {fines.data.length ? (
                    <Panel flush>
                        <ul className="divide-y md:hidden">
                            {fines.data.map((f) => (
                                <li key={f.id}>
                                    <Link
                                        href={`/admin/fines/${f.id}/edit`}
                                        aria-label={`Edit fine for ${f.name}: ${f.violation}`}
                                        className="flex items-start justify-between gap-4 p-4 hover:bg-ccs-soft"
                                    >
                                        <span className="min-w-0">
                                            <strong className="block font-medium">
                                                {f.name}
                                            </strong>
                                            <span className="block text-xs text-muted-foreground">
                                                {f.student_number}
                                            </span>
                                            <span className="mt-1.5 block text-sm">
                                                {f.violation}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-muted-foreground">
                                                Issued {date(f.issued_on)}
                                            </span>
                                        </span>
                                        <span className="flex shrink-0 flex-col items-end gap-1">
                                            <strong className="font-semibold tabular-nums">
                                                {peso(f.amount)}
                                            </strong>
                                            <StatusBadge status={f.status} />
                                        </span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Table className="hidden md:table">
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-5">
                                        Student
                                    </TableHead>
                                    <TableHead>Violation</TableHead>
                                    <TableHead className="text-right">
                                        Amount
                                    </TableHead>
                                    <TableHead>Issued</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {fines.data.map((f) => (
                                    <TableRow key={f.id}>
                                        <TableCell className="pl-5">
                                            <strong className="block font-medium">
                                                {f.name}
                                            </strong>
                                            <span className="text-xs text-muted-foreground">
                                                {f.student_number}
                                            </span>
                                        </TableCell>
                                        <TableCell className="max-w-64 whitespace-normal">
                                            {f.violation}
                                        </TableCell>
                                        <TableCell className="text-right font-medium tabular-nums">
                                            {peso(f.amount)}
                                        </TableCell>
                                        <TableCell>
                                            {date(f.issued_on)}
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge status={f.status} />
                                        </TableCell>
                                        <TableCell className="pr-5 text-right">
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="icon-sm"
                                            >
                                                <Link
                                                    aria-label={`Edit fine for ${f.name}`}
                                                    href={`/admin/fines/${f.id}/edit`}
                                                >
                                                    <Pencil />
                                                </Link>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="px-5 pb-4">
                            <Pager records={fines} />
                        </div>
                    </Panel>
                ) : (
                    <Empty
                        className="bg-white"
                        title={
                            search || status
                                ? "No matching fines"
                                : "No fines recorded"
                        }
                        text={
                            search || status
                                ? "Try a different name, student number or status."
                                : "Record a fine to start tracking it here."
                        }
                    />
                )}
            </div>
        </PortalLayout>
    );
}
