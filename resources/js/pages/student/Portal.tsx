import { Link, usePage } from "@inertiajs/react";
import PortalLayout from "../../layouts/PortalLayout";
import {
    Article,
    ContentCards,
    ContentPager,
    date,
    Empty,
    PasswordForm,
    Pager,
    labels,
} from "../../components/shared";
import type { Content, ContentList, Pagination, Shared } from "../../types";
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
    } | null;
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
            <div className="portal-page-heading">
                <span className="eyebrow">STUDENT PORTAL</span>
                <h1>
                    {section === "dashboard"
                        ? `Hello, ${auth.user?.name.split(" ")[0]}.`
                        : labels[section]}
                </h1>
                <p>
                    {section === "dashboard"
                        ? "Recent announcements and upcoming events."
                        : section === "grades"
                          ? "Grades released to your account."
                          : section === "profile"
                            ? "Student details on record."
                            : section === "settings"
                              ? "Update your account password."
                              : "Published college updates."}
                </p>
            </div>
            {section === "dashboard" && (
                <>
                    <div className="welcome-panel">
                        <div>
                            <span className="eyebrow">ACADEMIC RECORDS</span>
                            <h2>My grades</h2>
                            <p>View the grades released to your account.</p>
                            <Link
                                className="btn btn-yellow"
                                href="/student/grades"
                            >
                                View my grades
                            </Link>
                        </div>
                    </div>
                    <div className="portal-quick">
                        <Link href="/student/grades">
                            <strong>My grades</strong>
                        </Link>
                        <Link href="/student/announcements">
                            <strong>Announcements</strong>
                        </Link>
                        <Link href="/student/events">
                            <strong>College events</strong>
                        </Link>
                    </div>
                    <div className="dashboard-columns">
                        <section className="panel">
                            <div className="panel-heading">
                                <h2>Latest announcements</h2>
                                <Link href="/student/announcements">
                                    View all
                                </Link>
                            </div>
                            {announcements && (
                                <ContentCards
                                    records={announcements}
                                    prefix="/student"
                                    compact
                                />
                            )}
                        </section>
                        <section className="panel">
                            <div className="panel-heading">
                                <h2>Upcoming events</h2>
                                <Link href="/student/events">View all</Link>
                            </div>
                            {events && (
                                <ContentCards
                                    records={events}
                                    prefix="/student"
                                    compact
                                />
                            )}
                        </section>
                    </div>
                </>
            )}
            {section === "grades" && (
                <>
                    <div className="notice">
                        <p>
                            Only grades released to your account appear here.
                            This portal view is not an official transcript;
                            official records are governed by MinSU policy.
                        </p>
                    </div>
                    <section className="panel">
                        {grades?.data.length ? (
                            <>
                                <div className="table-wrap">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Subject</th>
                                                <th>Academic year / term</th>
                                                <th>Units</th>
                                                <th>Released grade</th>
                                                <th>Release date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {grades.data.map((g, i) => (
                                                <tr key={i}>
                                                    <td>
                                                        <strong>
                                                            {g.code}
                                                        </strong>
                                                        <small>{g.title}</small>
                                                    </td>
                                                    <td>
                                                        {g.academic_year}
                                                        <small>{g.term}</small>
                                                    </td>
                                                    <td>{g.units ?? "—"}</td>
                                                    <td>
                                                        <strong className="grade-value">
                                                            {g.value}
                                                        </strong>
                                                        {g.remark && (
                                                            <small>
                                                                {g.remark}
                                                            </small>
                                                        )}
                                                    </td>
                                                    <td>
                                                        {date(g.published_at)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <Pager records={grades} />
                            </>
                        ) : (
                            <Empty
                                title="No released grades yet"
                                text="When your authorized administrator releases a grade, it will appear here."
                            />
                        )}
                    </section>
                </>
            )}
            {records && (
                <section className="panel">
                    <ContentCards records={records} prefix="/student" />
                    <ContentPager
                        records={records}
                        base={`/student/${section}`}
                    />
                </section>
            )}
            {record && (
                <section className="panel">
                    <Link className="back-link" href={`/student/${section}`}>
                        ← Back to {labels[section].toLowerCase()}
                    </Link>
                    <Article record={record} />
                </section>
            )}
            {section === "profile" && (
                <section className="panel profile-panel">
                    <span className="avatar avatar-large">
                        {auth.user?.name[0]}
                    </span>
                    <h2>{auth.user?.name}</h2>
                    <p>{auth.user?.email}</p>
                    <dl>
                        <div>
                            <dt>Student number</dt>
                            <dd>{profile?.student_number || "Not assigned"}</dd>
                        </div>
                        <div>
                            <dt>Program</dt>
                            <dd>{profile?.program || "Not assigned"}</dd>
                        </div>
                        <div>
                            <dt>Year level</dt>
                            <dd>{profile?.year_level || "Not assigned"}</dd>
                        </div>
                    </dl>
                    <p className="muted">
                        For corrections to your institutional details, contact
                        your authorized college administrator.
                    </p>
                </section>
            )}
            {section === "settings" && <PasswordForm />}
        </PortalLayout>
    );
}
