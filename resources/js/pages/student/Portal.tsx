import { Link, usePage } from "@inertiajs/react";
import { ArrowLeft, IdCard, Layers, Users } from "lucide-react";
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
    SearchBox,
} from "@/components/shared";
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
type Props = {
    section: string;
    profileEdit?: ProfileEdit;
    announcements?: ContentList;
    events?: ContentList;
    records?: ContentList;
    record?: Content;
    search?: string;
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
    finePreview?: FineRow[];
    profile?: {
        student_number: string;
        program: string | null;
        year_level: number | null;
        section: string | null;
    } | null;
};
const intro: Record<string, string> = {
    dashboard: "Recent announcements and upcoming events.",
    fines: "Fines recorded on your account.",
    profile: "Student details on record.",
    settings: "Update your account password.",
};
export default function Portal({
    section,
    profileEdit,
    announcements,
    events,
    records,
    record,
    search = "",
    fines,
    fineView = "current",
    finePeriods = [],
    finePeriod,
    fineSummary,
    finePreview,
    profile,
}: Props) {
    const { auth } = usePage<Shared>().props;
    return (
        <PortalLayout section={section} compact={!!record}>
            {!record && section !== "dashboard" && section !== "profile" && (
                <div className="workspace-heading">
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
                    finePreview={finePreview}
                    search={search}
                    profile={profile}
                />
            )}
            {section === "fines" && fines && (
                <div className="grid gap-6">
                    <SearchBox action="/student/fines" initial={search}>
                        <input type="hidden" name="view" value={fineView} />
                        {finePeriod && (
                            <input
                                type="hidden"
                                name="semester"
                                value={finePeriod}
                            />
                        )}
                    </SearchBox>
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
                                <input type="hidden" name="q" value={search} />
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
                                search
                                    ? "No matching fines"
                                    : fineView === "history"
                                      ? "No previous fines"
                                      : "No fines on record"
                            }
                            text={
                                search
                                    ? "Try another keyword or clear your search."
                                    : fineView === "history"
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
                    <div className="mb-5">
                        <SearchBox
                            action={`/student/${section}`}
                            initial={search}
                        />
                    </div>
                    <ContentCards
                        records={records}
                        prefix="/student"
                        emptyTitle={search ? "No matching updates" : undefined}
                        emptyText={
                            search
                                ? "Try another keyword or clear your search."
                                : undefined
                        }
                    />
                    <ContentPager
                        records={records}
                        base={`/student/${section}`}
                        search={search}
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
                            For student ID or email corrections, contact your
                            authorized college administrator.
                        </p>
                    </section>
                    {profileEdit && (
                        <StudentProfileForm profile={profileEdit} />
                    )}
                </div>
            )}
            {section === "settings" && <PasswordForm confirmChanges />}
        </PortalLayout>
    );
}
