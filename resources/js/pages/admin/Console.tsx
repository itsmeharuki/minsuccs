import { Link } from "@inertiajs/react";
import { Info, Plus } from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import {
    labels,
    date,
    Empty,
    PageHeader,
    Pager,
    Panel,
    PasswordForm,
    SearchBox,
    StatusBadge,
    TextLink,
} from "@/components/shared";
import { FineTotals } from "@/components/fines";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type { Editorial, FineSummary, Pagination } from "@/types";
type Student = {
    id: number;
    name: string;
    email: string;
    student_number: string;
    program: string | null;
    year_level: number | null;
    active: boolean;
};
type Audit = {
    id: number;
    action: string;
    subject_type: string;
    subject_id: number | null;
    actor: string | null;
    created_at: string;
};
type Props = {
    section: string;
    stats?: { students: number; published: number; drafts: number };
    fines?: FineSummary;
    recent?: Editorial[];
    students?: Pagination<Student>;
    audits?: Pagination<Audit>;
    search?: string;
};
const intro: Record<string, string> = {
    dashboard: "Manage college content and keep your community informed.",
    students:
        "Institutional student records. Access is restricted to administrators.",
    "audit-logs": "A read-only history of recorded administrative changes.",
};
export default function Console({
    section,
    stats,
    fines,
    recent,
    students,
    audits,
    search,
}: Props) {
    return (
        <PortalLayout section={section}>
            <div className="mb-8">
                <PageHeader
                    title={
                        section === "dashboard" ? "Dashboard" : labels[section]
                    }
                    text={intro[section] ?? "Manage your account security."}
                >
                    {stats && (
                        <div className="flex flex-wrap gap-2">
                            <Button asChild>
                                <Link href="/admin/announcements/create">
                                    <Plus />
                                    New announcement
                                </Link>
                            </Button>
                            <Button asChild variant="outline">
                                <Link href="/admin/events/create">
                                    Create event
                                </Link>
                            </Button>
                        </div>
                    )}
                </PageHeader>
            </div>
            {stats && (
                <div className="grid gap-6">
                    <dl className="grid grid-cols-3 divide-x overflow-hidden rounded-xl border bg-white">
                        {[
                            ["Students", stats.students],
                            ["Published public items", stats.published],
                            ["Draft content", stats.drafts],
                        ].map(([name, value]) => (
                            <div key={name} className="p-3 sm:p-6">
                                <dt className="text-xs text-muted-foreground sm:text-sm">
                                    {name}
                                </dt>
                                <dd className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-ccs-green-deep">
                                    {value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    {fines && (
                        <section aria-labelledby="fines-heading">
                            <div className="mb-3 flex items-end justify-between gap-4">
                                <h2
                                    id="fines-heading"
                                    className="text-lg font-semibold"
                                >
                                    Fines
                                </h2>
                                <TextLink href="/admin/fines">
                                    Manage fines
                                </TextLink>
                            </div>
                            <FineTotals summary={fines} />
                        </section>
                    )}
                    <Panel
                        title="Recently updated content"
                        flush={!!recent?.length}
                    >
                        {recent?.length ? (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-5">
                                            Title
                                        </TableHead>
                                        <TableHead>Collection</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Updated</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {recent.map((r) => (
                                        <TableRow key={r.id}>
                                            <TableCell className="pl-5">
                                                <Link
                                                    className="font-medium text-ccs-green-deep hover:underline"
                                                    href={`/admin/${r.kind}/${r.id}/edit`}
                                                >
                                                    {r.title}
                                                </Link>
                                            </TableCell>
                                            <TableCell>
                                                {labels[r.kind]}
                                            </TableCell>
                                            <TableCell>
                                                <StatusBadge
                                                    status={r.status}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {date(r.updated_at)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        ) : (
                            <Empty
                                title="No content yet"
                                text="Create an announcement or event, review it, and choose when it goes live."
                            />
                        )}
                    </Panel>
                    <Alert className="bg-white">
                        <Info className="text-ccs-green" />
                        <AlertDescription>
                            Academic administration and grade publication are a
                            separate implementation milestone. Institutional
                            grading rules and authorization must be confirmed
                            before activation.
                        </AlertDescription>
                    </Alert>
                </div>
            )}
            {students && (
                <div className="grid gap-6">
                    <SearchBox action="/admin/students" initial={search} />
                    {students.data.length ? (
                        <Panel flush>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="pl-5">
                                            Student
                                        </TableHead>
                                        <TableHead>Student number</TableHead>
                                        <TableHead>Program / year</TableHead>
                                        <TableHead>Status</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {students.data.map((s) => (
                                        <TableRow key={s.id}>
                                            <TableCell className="pl-5">
                                                <strong className="block font-medium">
                                                    {s.name}
                                                </strong>
                                                <span className="text-xs text-muted-foreground">
                                                    {s.email}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {s.student_number}
                                            </TableCell>
                                            <TableCell>
                                                {s.program || "Not assigned"}
                                                <span className="block text-xs text-muted-foreground">
                                                    {s.year_level
                                                        ? `Year ${s.year_level}`
                                                        : "Year not assigned"}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                <StatusBadge
                                                    status={
                                                        s.active
                                                            ? "Active"
                                                            : "Inactive"
                                                    }
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <div className="px-5 pb-4">
                                <Pager records={students} />
                            </div>
                        </Panel>
                    ) : (
                        <Empty
                            className="bg-white"
                            title="No student records found"
                            text="Student account provisioning and roster management will follow the approved institutional process."
                        />
                    )}
                </div>
            )}
            {audits &&
                (audits.data.length ? (
                    <Panel flush>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="pl-5">
                                        Action
                                    </TableHead>
                                    <TableHead>Actor</TableHead>
                                    <TableHead>Record</TableHead>
                                    <TableHead>Date</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {audits.data.map((a) => (
                                    <TableRow key={a.id}>
                                        <TableCell className="pl-5 font-mono text-xs">
                                            {a.action}
                                        </TableCell>
                                        <TableCell>
                                            {a.actor || "System"}
                                        </TableCell>
                                        <TableCell>
                                            {a.subject_type} #{a.subject_id}
                                        </TableCell>
                                        <TableCell>
                                            {date(a.created_at)}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        <div className="px-5 pb-4">
                            <Pager records={audits} />
                        </div>
                    </Panel>
                ) : (
                    <Empty
                        className="bg-white"
                        title="No changes recorded yet"
                        text="Recorded administrative changes will appear here."
                    />
                ))}
            {section === "settings" && <PasswordForm />}
        </PortalLayout>
    );
}
