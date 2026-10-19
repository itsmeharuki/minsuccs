import { Link, useForm } from "@inertiajs/react";
import { CalendarDays, Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { Content, ContentList, Pagination } from "../types";
export const labels: Record<string, string> = {
    programs: "Academic programs",
    faculty: "Faculty & staff",
    announcements: "Announcements",
    news: "News",
    events: "Events",
    gallery: "Campus gallery",
    pages: "Public pages",
    "audit-logs": "Audit logs",
    students: "Students",
    dashboard: "Overview",
    profile: "My profile",
    settings: "Account settings",
    grades: "My grades",
};
export function date(value: string | null) {
    return value
        ? new Intl.DateTimeFormat("en-PH", {
              month: "short",
              day: "numeric",
              year: "numeric",
              timeZone: "Asia/Manila",
          }).format(new Date(value))
        : "";
}
export function ArrowLink({
    href,
    children,
}: {
    href: string;
    children: React.ReactNode;
}) {
    return (
        <Link className="arrow-link" href={href}>
            {children}
        </Link>
    );
}
export function Empty({
    title = "Nothing published yet",
    text = "Check back for updates from the college.",
}: {
    title?: string;
    text?: string;
}) {
    return (
        <div className="empty">
            <h3>{title}</h3>
            <p>{text}</p>
        </div>
    );
}
export function ContentCards({
    records,
    prefix = "",
    compact = false,
}: {
    records: ContentList;
    prefix?: string;
    compact?: boolean;
}) {
    return records.items.length ? (
        <div className={compact ? "feed" : "card-grid"}>
            {records.items.slice(0, compact ? 3 : 9).map((record) => (
                <Link
                    className={compact ? "feed-item" : "content-card"}
                    key={record.slug}
                    href={`${prefix}/${record.kind}/${record.slug}`}
                >
                    <span className="eyebrow">
                        {record.startsAt
                            ? date(record.startsAt)
                            : date(record.publishedAt) || labels[record.kind]}
                    </span>
                    <h3>{record.title}</h3>
                    <p>{record.summary}</p>
                    {record.venue && <small>{record.venue}</small>}
                </Link>
            ))}
        </div>
    ) : (
        <Empty
            title={
                compact
                    ? "No updates posted"
                    : `No ${labels[records.items[0]?.kind] || "content"} published yet`
            }
            text="Approved college updates will appear here once published."
        />
    );
}
export function ContentPager({
    records,
    base,
    search = "",
}: {
    records: ContentList;
    base: string;
    search?: string;
}) {
    return records.lastPage > 1 ? (
        <nav className="pagination" aria-label="Pagination">
            {records.page > 1 && (
                <Link
                    href={`${base}?page=${records.page - 1}&q=${encodeURIComponent(search)}`}
                >
                    <ChevronLeft size={16} />
                    Previous
                </Link>
            )}
            <span>
                Page {records.page} of {records.lastPage}
            </span>
            {records.page < records.lastPage && (
                <Link
                    href={`${base}?page=${records.page + 1}&q=${encodeURIComponent(search)}`}
                >
                    Next
                    <ChevronRight size={16} />
                </Link>
            )}
        </nav>
    ) : null;
}
export function Pager<T>({ records }: { records: Pagination<T> }) {
    return records.last_page > 1 ? (
        <nav className="pagination" aria-label="Pagination">
            {records.prev_page_url && (
                <Link href={records.prev_page_url}>Previous</Link>
            )}
            <span>
                Page {records.current_page} of {records.last_page}
            </span>
            {records.next_page_url && (
                <Link href={records.next_page_url}>Next</Link>
            )}
        </nav>
    ) : null;
}
export function SearchBox({
    initial = "",
    action,
    children,
}: {
    initial?: string;
    action: string;
    children?: React.ReactNode;
}) {
    return (
        <form className="search-form" action={action} method="get">
            <div className="search-input">
                <Search size={19} />
                <input
                    aria-label="Search"
                    name="q"
                    placeholder="Search by keyword…"
                    defaultValue={initial}
                    maxLength={120}
                />
            </div>
            {children}
            <button className="btn btn-green" type="submit">
                Search
            </button>
        </form>
    );
}
export function Article({ record }: { record: Content }) {
    return (
        <article className="article">
            <span className="eyebrow">
                {labels[record.kind]}
                {record.publishedAt && ` · ${date(record.publishedAt)}`}
            </span>
            <h1>{record.title}</h1>
            <p className="article-lead">{record.summary}</p>
            {record.startsAt && (
                <div className="notice">
                    <CalendarDays size={20} />
                    <div>
                        {date(record.startsAt)}
                        {record.venue && ` · ${record.venue}`}
                    </div>
                </div>
            )}
            <div className="prose">{record.body}</div>
        </article>
    );
}
export function PasswordForm() {
    const f = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });
    return (
        <form
            className="form-panel"
            onSubmit={(e) => {
                e.preventDefault();
                f.put("/account/password", { onSuccess: () => f.reset() });
            }}
        >
            <h2>Update password</h2>
            <p>
                Use at least 12 characters with uppercase, lowercase, and a
                number.
            </p>
            {(
                [
                    "current_password",
                    "password",
                    "password_confirmation",
                ] as const
            ).map((key, i) => (
                <label key={key}>
                    {
                        [
                            "Current password",
                            "New password",
                            "Confirm new password",
                        ][i]
                    }
                    <input
                        type="password"
                        autoComplete={i ? "new-password" : "current-password"}
                        value={f.data[key]}
                        onChange={(e) => f.setData(key, e.target.value)}
                        required
                    />
                    <FieldError message={f.errors[key]} />
                </label>
            ))}
            <button className="btn btn-green" disabled={f.processing}>
                {f.processing ? "Saving…" : "Update password"}
            </button>
        </form>
    );
}
export function FieldError({ message }: { message?: string }) {
    return message ? (
        <span className="field-error" role="alert">
            {message}
        </span>
    ) : null;
}
