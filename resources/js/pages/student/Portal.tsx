import { Link, usePage } from "@inertiajs/react";
import { ArrowLeft, Info } from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import {
    Article,
    ContentCards,
    ContentPager,
    date,
    Empty,
    PageHeader,
    Panel,
    PasswordForm,
    Pager,
    TextLink,
    labels,
} from "@/components/shared";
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
import type { Content, ContentList, Pagination, Shared } from "@/types";
type Grade = {
    code: string;
    title: string;
    units: string | null;
    academic_year: string;
    term: string;
    value: string;
    remark: string | null;
    published_at: string;
};
type Props = {
    section: string;
    announcements?: ContentList;
    events?: ContentList;
    records?: ContentList;
    record?: Content;
    grades?: Pagination<Grade>;
    profile?: {
        student_number: string;
        program: string | null;
        year_level: number | null;
        section: string | null;
    } | null;
};
const intro: Record<string, string> = {
    dashboard: "Recent announcements and upcoming events.",
    grades: "Grades released to your account.",
    profile: "Student details on record.",
    settings: "Update your account password.",
};
export default function Portal({
    section,
    announcements,
    events,
    records,
    record,
    grades,
    profile,
}: Props) {
    const { auth } = usePage<Shared>().props;
    return (
        <PortalLayout section={section}>
            {!record && (
                <div className="mb-8">
                    <PageHeader
                        title={
                            section === "dashboard"
                                ? `Hello, ${auth.user?.name.split(" ")[0]}.`
                                : labels[section]
                        }
                        text={intro[section] ?? "Published college updates."}
                    />
                </div>
            )}
            {section === "dashboard" && (
                <div className="grid gap-6">
                    <div className="flex flex-col items-start justify-between gap-4 rounded-xl border bg-white p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <h2 className="text-xl font-semibold">My grades</h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                View the grades released to your account.
                            </p>
                        </div>
                        <Button asChild>
                            <Link href="/student/grades" prefetch>
                                View my grades
                            </Link>
                        </Button>
                    </div>
                    <div className="grid gap-6 lg:grid-cols-2">
                        <Panel
                            title="Latest announcements"
                            action={
                                <TextLink href="/student/announcements">
                                    View all
                                </TextLink>
                            }
                        >
                            {announcements && (
                                <ContentCards
                                    records={announcements}
                                    prefix="/student"
                                    compact
                                />
                            )}
                        </Panel>
                        <Panel
                            title="Upcoming events"
                            action={
                                <TextLink href="/student/events">
                                    View all
                                </TextLink>
                            }
                        >
                            {events && (
                                <ContentCards
                                    records={events}
                                    prefix="/student"
                                    compact
                                />
                            )}
                        </Panel>
                    </div>
                </div>
            )}
            {section === "grades" && (
                <div className="grid gap-6">
                    <Alert className="border-ccs-yellow/60 bg-[#fffaeb]">
                        <Info className="text-ccs-green" />
                        <AlertDescription className="text-foreground/80">
                            Only grades released to your account appear here.
                            This portal view is not an official transcript;
                            official records are governed by MinSU policy.
                        </AlertDescription>
                    </Alert>
                    {grades?.data.length ? (
                        <Panel flush>
                            <Table className="hidden md:table">
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Subject</TableHead>
                                        <TableHead>
                                            Academic year / term
                                        </TableHead>
                                        <TableHead>Units</TableHead>
                                        <TableHead>Released grade</TableHead>
                                        <TableHead>Release date</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {grades.data.map((g, i) => (
                                        <TableRow key={i}>
                                            <TableCell>
                                                <strong className="block">
                                                    {g.code}
                                                </strong>
                                                <span className="text-xs text-muted-foreground">
                                                    {g.title}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {g.academic_year}
                                                <span className="block text-xs text-muted-foreground">
                                                    {g.term}
                                                </span>
                                            </TableCell>
                                            <TableCell>
                                                {g.units ?? "—"}
                                            </TableCell>
                                            <TableCell>
                                                <strong className="font-display text-lg text-ccs-green-deep">
                                                    {g.value}
                                                </strong>
                                                {g.remark && (
                                                    <span className="block text-xs text-muted-foreground">
                                                        {g.remark}
                                                    </span>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {date(g.published_at)}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            <ul className="divide-y md:hidden">
                                {grades.data.map((g, i) => (
                                    <li
                                        key={i}
                                        className="flex items-start justify-between gap-4 p-4"
                                    >
                                        <div className="min-w-0">
                                            <strong className="block">
                                                {g.code}
                                            </strong>
                                            <span className="block text-sm text-muted-foreground">
                                                {g.title}
                                            </span>
                                            <span className="mt-1 block text-xs text-muted-foreground">
                                                {g.academic_year}, {g.term}
                                                {g.units &&
                                                    `, ${g.units} units`}
                                            </span>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <strong className="font-display text-xl text-ccs-green-deep">
                                                {g.value}
                                            </strong>
                                            {g.remark && (
                                                <span className="block text-xs text-muted-foreground">
                                                    {g.remark}
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="px-4 pb-4">
                                <Pager records={grades} />
                            </div>
                        </Panel>
                    ) : (
                        <Empty
                            title="No released grades yet"
                            text="When your authorized administrator releases a grade, it will appear here."
                            className="bg-white"
                        />
                    )}
                </div>
            )}
            {records && (
                <Panel>
                    <ContentCards records={records} prefix="/student" />
                    <ContentPager
                        records={records}
                        base={`/student/${section}`}
                    />
                </Panel>
            )}
            {record && (
                <Panel>
                    <Link
                        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-ccs-green"
                        href={`/student/${section}`}
                    >
                        <ArrowLeft className="size-4" />
                        Back to {labels[section].toLowerCase()}
                    </Link>
                    <Article record={record} />
                </Panel>
            )}
            {section === "profile" && (
                <Panel className="max-w-2xl">
                    <div className="flex items-center gap-4">
                        <span
                            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-ccs-yellow font-display text-xl font-semibold text-foreground"
                            aria-hidden
                        >
                            {auth.user?.name[0]}
                        </span>
                        <div className="min-w-0">
                            <h2 className="truncate text-xl font-semibold">
                                {auth.user?.name}
                            </h2>
                            <p className="truncate text-sm text-muted-foreground">
                                {auth.user?.email}
                            </p>
                        </div>
                    </div>
                    <dl className="mt-6 divide-y border-y">
                        {[
                            ["Student number", profile?.student_number],
                            ["Program", profile?.program],
                            ["Year level", profile?.year_level],
                            ["Section", profile?.section],
                        ].map(([term, value]) => (
                            <div
                                key={String(term)}
                                className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr]"
                            >
                                <dt className="text-sm text-muted-foreground">
                                    {term}
                                </dt>
                                <dd className="font-medium">
                                    {value || "Not assigned"}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className="mt-4 text-sm text-muted-foreground">
                        For corrections to your institutional details, contact
                        your authorized college administrator.
                    </p>
                </Panel>
            )}
            {section === "settings" && <PasswordForm />}
        </PortalLayout>
    );
}
