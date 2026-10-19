import { Link } from "@inertiajs/react";
import { Plus } from "lucide-react";
import PortalLayout from "../../layouts/PortalLayout";
import {
    labels,
    date,
    Empty,
    Pager,
    PasswordForm,
    SearchBox,
} from "../../components/shared";
import type { Editorial, Pagination } from "../../types";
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
    recent?: Editorial[];
    students?: Pagination<Student>;
    audits?: Pagination<Audit>;
    search?: string;
};
export default function Console({
    section,
    stats,
    recent,
    students,
    audits,
    search,
}: Props) {
    return (
        <PortalLayout section={section}>
            <div className="portal-page-heading">
                <span className="eyebrow">CCS ADMINISTRATION</span>
                <h1>
                    {section === "dashboard" ? "Dashboard" : labels[section]}
                </h1>
                <p>
                    {section === "dashboard"
                        ? "Manage college content and keep your community informed."
                        : section === "students"
                          ? "Institutional student records. Access is restricted to administrators."
                          : section === "audit-logs"
                            ? "A read-only history of recorded administrative changes."
                            : "Manage your account security."}
                </p>
            </div>
            {stats && (
                <>
                    <div className="stat-grid">
                        {[
                            {
                                name: "Students",
                                value: stats.students,
                            },
                            {
                                name: "Published public items",
                                value: stats.published,
                            },
                            {
                                name: "Draft content",
                                value: stats.drafts,
                            },
                        ].map(({ name, value }) => (
                            <div className="stat-card" key={name}>
                                <span>{name}</span>
                                <strong>{value}</strong>
                            </div>
                        ))}
                    </div>
                    <div className="admin-actions">
                        <Link
                            className="btn btn-green"
                            href="/admin/announcements/create"
                        >
                            <Plus size={17} />
                            New announcement
                        </Link>
                        <Link
                            className="btn btn-outline"
                            href="/admin/events/create"
                        >
                            Create event
                        </Link>
                    </div>
                    <section className="panel">
                        <div className="panel-heading">
                            <h2>Recently updated content</h2>
                        </div>
                        {recent?.length ? (
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Title</th>
                                            <th>Collection</th>
                                            <th>Status</th>
                                            <th>Updated</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {recent.map((r) => (
                                            <tr key={r.id}>
                                                <td>
                                                    <Link
                                                        className="table-link"
                                                        href={`/admin/${r.kind}/${r.id}/edit`}
                                                    >
                                                        {r.title}
                                                    </Link>
                                                </td>
                                                <td>{labels[r.kind]}</td>
                                                <td>
                                                    <span
                                                        className={`status-pill ${r.status}`}
                                                    >
                                                        {r.status}
                                                    </span>
                                                </td>
                                                <td>{date(r.updated_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <Empty
                                title="No content yet"
                                text="Create an announcement or event, review it, and choose when it goes live."
                            />
                        )}
                    </section>
                    <div className="notice">
                        <p>
                            Academic administration and grade publication are a
                            separate implementation milestone. Institutional
                            grading rules and authorization must be confirmed
                            before activation.
                        </p>
                    </div>
                </>
            )}
            {students && (
                <>
                    <SearchBox action="/admin/students" initial={search} />
                    <section className="panel">
                        {students.data.length ? (
                            <>
                                <div className="table-wrap">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Student</th>
                                                <th>Student number</th>
                                                <th>Program / year</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {students.data.map((s) => (
                                                <tr key={s.id}>
                                                    <td>
                                                        <strong>
                                                            {s.name}
                                                        </strong>
                                                        <small>{s.email}</small>
                                                    </td>
                                                    <td>{s.student_number}</td>
                                                    <td>
                                                        {s.program ||
                                                            "Not assigned"}
                                                        <small>
                                                            {s.year_level
                                                                ? `Year ${s.year_level}`
                                                                : "Year not assigned"}
                                                        </small>
                                                    </td>
                                                    <td>
                                                        <span className="status-pill">
                                                            {s.active
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <Pager records={students} />
                            </>
                        ) : (
                            <Empty
                                title="No student records found"
                                text="Student account provisioning and roster management will follow the approved institutional process."
                            />
                        )}
                    </section>
                </>
            )}
            {audits && (
                <section className="panel">
                    {audits.data.length ? (
                        <>
                            <div className="table-wrap">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Action</th>
                                            <th>Actor</th>
                                            <th>Record</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {audits.data.map((a) => (
                                            <tr key={a.id}>
                                                <td>{a.action}</td>
                                                <td>{a.actor || "System"}</td>
                                                <td>
                                                    {a.subject_type} #
                                                    {a.subject_id}
                                                </td>
                                                <td>{date(a.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <Pager records={audits} />
                        </>
                    ) : (
                        <Empty
                            title="No changes recorded yet"
                            text="Recorded administrative changes will appear here."
                        />
                    )}
                </section>
            )}
            {section === "settings" && <PasswordForm />}
        </PortalLayout>
    );
}
