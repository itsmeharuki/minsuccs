import { Link } from "@inertiajs/react";
import { Pencil, Plus } from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import {
    labels,
    date,
    Empty,
    PageHeader,
    Pager,
    Panel,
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
import type { Editorial, Pagination } from "@/types";
export default function Content({
    kind,
    records,
    search,
    status,
}: {
    kind: string;
    records: Pagination<Editorial>;
    search: string;
    status: string;
}) {
    return (
        <PortalLayout section={kind}>
            <div className="mb-8">
                <PageHeader
                    title={labels[kind]}
                    text="Create, review, and publish approved college information."
                >
                    <Button asChild>
                        <Link href={`/admin/${kind}/create`}>
                            <Plus />
                            Create content
                        </Link>
                    </Button>
                </PageHeader>
            </div>
            <div className="grid gap-6">
                <SearchBox action={`/admin/${kind}`} initial={search}>
                    <NativeSelect
                        name="status"
                        aria-label="Filter publication status"
                        defaultValue={status}
                        className="h-10 bg-white"
                        wrapperClassName="sm:w-52"
                    >
                        <NativeSelectOption value="">
                            All statuses
                        </NativeSelectOption>
                        <NativeSelectOption value="draft">
                            Draft
                        </NativeSelectOption>
                        <NativeSelectOption value="published">
                            Published / scheduled
                        </NativeSelectOption>
                        <NativeSelectOption value="archived">
                            Archived
                        </NativeSelectOption>
                    </NativeSelect>
                </SearchBox>
                {records.data.length ? (
                    <Panel flush>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-5">
                                        Title
                                    </TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Audience</TableHead>
                                    <TableHead>Release date</TableHead>
                                    <TableHead>
                                        <span className="sr-only">Actions</span>
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {records.data.map((r) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="pl-5">
                                            <Link
                                                className="font-medium text-ccs-green-deep hover:underline"
                                                href={`/admin/${kind}/${r.id}/edit`}
                                            >
                                                {r.title}
                                            </Link>
                                            <span className="block text-xs text-muted-foreground">
                                                /{kind}/{r.slug}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <StatusBadge
                                                status={
                                                    r.status === "published" &&
                                                    r.published_at &&
                                                    new Date(r.published_at) >
                                                        new Date()
                                                        ? "Scheduled"
                                                        : r.status
                                                }
                                            />
                                        </TableCell>
                                        <TableCell className="capitalize">
                                            {r.audience}
                                        </TableCell>
                                        <TableCell>
                                            {date(r.published_at) || "—"}
                                        </TableCell>
                                        <TableCell className="pr-5 text-right">
                                            <Button
                                                asChild
                                                variant="ghost"
                                                size="icon-sm"
                                            >
                                                <Link
                                                    aria-label={`Edit ${r.title}`}
                                                    href={`/admin/${kind}/${r.id}/edit`}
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
                            <Pager records={records} />
                        </div>
                    </Panel>
                ) : (
                    <Empty
                        className="bg-white"
                        title={`No ${labels[kind].toLowerCase()} yet`}
                        text="Start with approved content, save a draft, then publish when it is ready."
                    />
                )}
            </div>
        </PortalLayout>
    );
}
