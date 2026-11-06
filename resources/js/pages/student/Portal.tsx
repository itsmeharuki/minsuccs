import { Link, usePage } from "@inertiajs/react";
import {
    ArrowLeft,
    Info,
    Wrench,
    IdCard,
    GraduationCap,
    Layers,
    Users,
} from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import StudentOverview from "@/components/student/StudentOverview";
import StudentProfileForm, {
    type ProfileEdit,
} from "@/components/student/StudentProfileForm";
import ProfileAvatarEditor from "@/components/student/ProfileAvatarEditor";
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
    peso,
    StatusBadge,
    labels,
} from "@/components/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import type {
    Content,
    ContentList,
    FineRow,
    Pagination,
    Shared,
    StudentFineSummary,
} from "@/types";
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
    profileEdit?: ProfileEdit;
    announcements?: ContentList;
    events?: ContentList;
    records?: ContentList;
    record?: Content;
    grades?: Pagination<Grade>;
    fines?: Pagination<FineRow>;
    fineView?: "current" | "history";
    finePeriods?: Array<{
        id: number;
        academic_year: string;
        semester: string;
        closed_at: string;
    }>;
    finePeriod?: number | null;
    fineSummary?: StudentFineSummary;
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
    fines: "Fines recorded on your account.",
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
    fines,
    fineView = "current",
    finePeriods = [],
    finePeriod,
    fineSummary,
    profile,
    profileEdit,
}: Props) {
    const { auth } = usePage<Shared>().props;
    if (section === "grades" || section === "fines") {
        return (
            <PortalLayout section={section}>
                <section
                    className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center sm:p-10"
                    aria-labelledby="maintenance-title"
                >
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-600">
                        <Wrench aria-hidden="true" className="size-7" />
                    </div>
                    <p className="mt-6 text-sm font-medium text-slate-600">
                        {labels[section]}
                    </p>
                    <h1
                        id="maintenance-title"
                        className="mt-2 text-2xl font-semibold"
                    >
                        This page is under construction
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        We are preparing this page. Please check back later. You
                        can continue browsing the student portal or college
                        website.
                    </p>
                    <Link
                        href="/student/dashboard"
                        className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg bg-slate-700 px-5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                        <ArrowLeft aria-hidden="true" className="size-4" />
                        Back to overview
                    </Link>
                </section>
            </PortalLayout>
        );
    }
    return (
        <PortalLayout section={section}>
            {!record && section !== "dashboard" && section !== "profile" && (
                <div
                    className={`workspace-heading${section === "profile" ? " student-profile-heading" : ""}`}
                >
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
                <StudentOverview
                    announcements={announcements}
                    events={events}
                    fineSummary={fineSummary}
                    profile={profile}
                />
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
                            className="workspace-empty bg-white"
                        />
                    )}
                </div>
            )}
            {section === "fines" && fines && (
                <div className="grid gap-6">
                    <nav
                        className="flex flex-wrap gap-2"
                        aria-label="Fine records"
                    >
                        <Link
                            href="/student/fines"
                            aria-current={
                                fineView === "current" ? "page" : undefined
                            }
                            className={`rounded-lg border px-4 py-3 text-sm font-semibold ${fineView === "current" ? "border-amber-300 bg-amber-100 text-amber-950" : "bg-white"}`}
                        >
                            Current fines
                        </Link>
                        <Link
                            href="/student/fines?view=history"
                            aria-current={
                                fineView === "history" ? "page" : undefined
                            }
                            className={`rounded-lg border px-4 py-3 text-sm font-semibold ${fineView === "history" ? "border-amber-300 bg-amber-100 text-amber-950" : "bg-white"}`}
                        >
                            Previous semesters
                        </Link>
                    </nav>
                    <dl className="grid grid-cols-2 divide-x overflow-hidden rounded-xl border bg-white">
                        <div className="p-4 sm:p-6">
                            <dt className="text-sm text-muted-foreground">
                                Current unpaid total
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold tracking-tight text-ccs-green-deep tabular-nums sm:text-3xl">
                                {peso(fineSummary?.unpaid_total ?? 0)}
                            </dd>
                        </div>
                        <div className="p-4 sm:p-6">
                            <dt className="text-sm text-muted-foreground">
                                Current unpaid fines
                            </dt>
                            <dd className="mt-1 text-2xl font-semibold tracking-tight text-ccs-green-deep tabular-nums sm:text-3xl">
                                {fineSummary?.unpaid_count ?? 0}
                            </dd>
                        </div>
                    </dl>
                    {fineView === "history" && (
                        <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                                Previous fines are preserved as they were when
                                the semester was closed. These records are
                                read-only; the totals above show your current
                                fines.
                            </p>
                            <form
                                method="get"
                                action="/student/fines"
                                className="flex flex-wrap items-end gap-3"
                            >
                                <input
                                    type="hidden"
                                    name="view"
                                    value="history"
                                />
                                <label
                                    htmlFor="fine-history-semester"
                                    className="grid gap-2 text-sm font-medium"
                                >
                                    Semester
                                    <select
                                        id="fine-history-semester"
                                        name="semester"
                                        defaultValue={finePeriod ?? ""}
                                        className="min-h-11 max-w-full rounded-md border bg-white px-3 py-2"
                                    >
                                        <option value="">
                                            All previous semesters
                                        </option>
                                        {finePeriods.map((period) => (
                                            <option
                                                key={period.id}
                                                value={period.id}
                                            >
                                                {period.academic_year} ·{" "}
                                                {period.semester}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <button className="min-h-11 rounded-md border bg-white px-4 text-sm font-semibold">
                                    View semester
                                </button>
                            </form>
                        </div>
                    )}
                    {fines.data.length ? (
                        <Panel flush>
                            <ul className="divide-y">
                                {fines.data.map((fine) => (
                                    <li
                                        key={fine.id}
                                        className="flex items-start justify-between gap-4 p-4 sm:px-6"
                                    >
                                        <div className="min-w-0">
                                            <strong className="block font-medium">
                                                {fine.violation}
                                            </strong>
                                            {fine.closed_at && (
                                                <span className="mt-1 block text-xs font-medium text-amber-900">
                                                    {fine.academic_year} ·{" "}
                                                    {fine.semester} · Archived{" "}
                                                    {date(fine.closed_at)}
                                                </span>
                                            )}
                                            <span className="mt-0.5 block text-xs text-muted-foreground">
                                                Issued {date(fine.issued_on)}
                                                {fine.settled_on &&
                                                    `, ${fine.status} ${date(fine.settled_on)}`}
                                                {fine.reference &&
                                                    `, ref. ${fine.reference}`}
                                            </span>
                                        </div>
                                        <div className="flex shrink-0 flex-col items-end gap-1">
                                            <strong className="font-semibold tabular-nums">
                                                {peso(fine.amount)}
                                            </strong>
                                            <StatusBadge status={fine.status} />
                                            {fineView === "history" && (
                                                <span className="text-xs text-muted-foreground">
                                                    Status at reset
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                            <div className="px-4 pb-4">
                                <Pager records={fines} />
                            </div>
                        </Panel>
                    ) : (
                        <Empty
                            title={
                                fineView === "history"
                                    ? "No previous fines"
                                    : "No fines on record"
                            }
                            text={
                                fineView === "history"
                                    ? "Your previous semester fines will appear here after an administrator closes a semester."
                                    : "Fines recorded by the college will appear here."
                            }
                            className="workspace-empty bg-white"
                        />
                    )}
                    <p className="text-sm text-muted-foreground">
                        Questions about a fine? Contact your authorized college
                        administrator.
                    </p>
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
                <div className="student-profile-page">
                    <h1 className="sr-only">My profile</h1>
                    <ProfileAvatarEditor user={auth.user} />
                    <section
                        className="student-information-panel"
                        aria-labelledby="student-information-title"
                    >
                        <h2 id="student-information-title">
                            Student information
                        </h2>
                        <dl className="student-information-grid">
                            {[
                                {
                                    label: "Student number",
                                    value: profile?.student_number,
                                    icon: IdCard,
                                },
                                {
                                    label: "Program",
                                    value: profile?.program,
                                    icon: GraduationCap,
                                },
                                {
                                    label: "Year level",
                                    value: profile?.year_level,
                                    icon: Layers,
                                },
                                {
                                    label: "Section",
                                    value: profile?.section,
                                    icon: Users,
                                },
                            ].map(({ label, value, icon: Icon }) => (
                                <div
                                    key={label}
                                    className="student-information-row"
                                >
                                    <span className="student-information-icon">
                                        <Icon aria-hidden="true" />
                                    </span>
                                    <div>
                                        <dt>{label}</dt>
                                        <dd>{value || "Not assigned"}</dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                        <p className="student-information-note">
                            For student ID, email or program corrections,
                            contact your authorized college administrator.
                        </p>
                    </section>
                    {profileEdit && (
                        <StudentProfileForm profile={profileEdit} />
                    )}
                </div>
            )}
            {section === "settings" && <PasswordForm />}
        </PortalLayout>
    );
}
