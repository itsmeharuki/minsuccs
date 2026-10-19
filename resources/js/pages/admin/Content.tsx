import { Link } from "@inertiajs/react";
import { Plus, Pencil } from "lucide-react";
import PortalLayout from "../../layouts/PortalLayout";
import { labels, date, SearchBox, Empty, Pager } from "../../components/shared";
import type { Editorial, Pagination } from "../../types";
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
            <div className="portal-page-heading heading-with-action">
                <div>
                    <span className="eyebrow">EDITORIAL CONTENT</span>
                    <h1>{labels[kind]}</h1>
                    <p>
                        Create, review, and publish approved college
                        information.
                    </p>
                </div>
                <Link className="btn btn-green" href={`/admin/${kind}/create`}>
                    <Plus size={18} />
                    Create content
                </Link>
            </div>
            <SearchBox action={`/admin/${kind}`} initial={search}>
                <select
                    name="status"
                    aria-label="Filter publication status"
                    defaultValue={status}
                >
                    <option value="">All statuses</option>
                    <option value="draft">Draft</option>
                    <option value="published">Published / scheduled</option>
                    <option value="archived">Archived</option>
                </select>
            </SearchBox>
            <section className="panel">
                {records.data.length ? (
                    <>
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Status</th>
                                        <th>Audience</th>
                                        <th>Release date</th>
                                        <th>
                                            <span className="sr-only">
                                                Actions
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {records.data.map((r) => (
                                        <tr key={r.id}>
                                            <td>
                                                <Link
                                                    className="table-link"
                                                    href={`/admin/${kind}/${r.id}/edit`}
                                                >
                                                    {r.title}
                                                </Link>
                                                <small>
                                                    /{kind}/{r.slug}
                                                </small>
                                            </td>
                                            <td>
                                                <span
                                                    className={`status-pill ${r.status}`}
                                                >
                                                    {r.status === "published" &&
                                                    r.published_at &&
                                                    new Date(r.published_at) >
                                                        new Date()
                                                        ? "Scheduled"
                                                        : r.status}
                                                </span>
                                            </td>
                                            <td>{r.audience}</td>
                                            <td>
                                                {date(r.published_at) || "—"}
                                            </td>
                                            <td>
                                                <Link
                                                    className="icon-button"
                                                    aria-label={`Edit ${r.title}`}
                                                    href={`/admin/${kind}/${r.id}/edit`}
                                                >
                                                    <Pencil size={17} />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <Pager records={records} />
                    </>
                ) : (
                    <Empty
                        title={`No ${labels[kind].toLowerCase()} yet`}
                        text="Start with approved content, save a draft, then publish when it is ready."
                    />
                )}
            </section>
        </PortalLayout>
    );
}
