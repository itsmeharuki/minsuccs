import { Link, useForm } from "@inertiajs/react";
import { Save, ArrowLeft } from "lucide-react";
import { useState } from "react";
import PortalLayout from "../../layouts/PortalLayout";
import { labels, FieldError } from "../../components/shared";
import type { Editorial } from "../../types";
function localDate(s: string | null | undefined) {
    if (!s) return "";
    const d = new Date(s);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
        .toISOString()
        .slice(0, 16);
}
export default function Editor({
    kind,
    record,
}: {
    kind: string;
    record?: Editorial;
}) {
    const f = useForm({
        title: record?.title || "",
        slug: record?.slug || "",
        summary: record?.summary || "",
        body: record?.body || "",
        status: record?.status || "draft",
        audience: record?.audience || "public",
        published_at: localDate(record?.published_at),
        expires_at: localDate(record?.expires_at),
        starts_at: localDate(record?.starts_at),
        ends_at: localDate(record?.ends_at),
        venue: record?.venue || "",
    });
    const [confirm, setConfirm] = useState(false);
    const [slugEdited, setSlugEdited] = useState(!!record);
    function save() {
        f.transform((d) => ({
            ...d,
            published_at: d.published_at
                ? new Date(d.published_at).toISOString()
                : "",
            expires_at: d.expires_at
                ? new Date(d.expires_at).toISOString()
                : "",
            starts_at: d.starts_at ? new Date(d.starts_at).toISOString() : "",
            ends_at: d.ends_at ? new Date(d.ends_at).toISOString() : "",
        }));
        if (record)
            f.put(`/admin/${kind}/${record.id}`, {
                onFinish: () => setConfirm(false),
            });
        else f.post(`/admin/${kind}`, { onFinish: () => setConfirm(false) });
    }
    return (
        <PortalLayout
            section={kind}
            title={record ? "Edit content" : "Create content"}
        >
            <Link className="back-link" href={`/admin/${kind}`}>
                <ArrowLeft size={16} />
                Back to {labels[kind].toLowerCase()}
            </Link>
            <div className="portal-page-heading">
                <span className="eyebrow">{labels[kind]}</span>
                <h1>{record ? "Edit content" : "Create content"}</h1>
                <p>
                    Use approved college information. Keep student records and
                    grades out of public content.
                </p>
            </div>
            <form
                className="editor-grid"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (f.data.status === "published") setConfirm(true);
                    else save();
                }}
            >
                <section className="form-panel">
                    <h2>Content details</h2>
                    <label>
                        Title
                        <input
                            required
                            maxLength={180}
                            value={f.data.title}
                            onChange={(e) => {
                                f.setData("title", e.target.value);
                                if (!slugEdited)
                                    f.setData(
                                        "slug",
                                        e.target.value
                                            .toLowerCase()
                                            .replace(/[^a-z0-9]+/g, "-")
                                            .replace(/^-|-$/g, ""),
                                    );
                            }}
                        />
                        <FieldError message={f.errors.title} />
                    </label>
                    <label>
                        URL slug
                        <input
                            required
                            maxLength={180}
                            pattern="[a-zA-Z0-9_-]+"
                            value={f.data.slug}
                            onChange={(e) => {
                                setSlugEdited(true);
                                f.setData("slug", e.target.value);
                            }}
                        />
                        <small>
                            {kind === "pages"
                                ? "Use about, contact, privacy, or accessibility for the built-in public pages."
                                : "Use a short, unique URL with letters, numbers, and hyphens."}
                        </small>
                        <FieldError message={f.errors.slug} />
                    </label>
                    <label>
                        Short summary
                        <textarea
                            required
                            rows={3}
                            maxLength={500}
                            value={f.data.summary}
                            onChange={(e) =>
                                f.setData("summary", e.target.value)
                            }
                        />
                        <FieldError message={f.errors.summary} />
                    </label>
                    <label>
                        Body
                        <textarea
                            required
                            rows={14}
                            maxLength={30000}
                            value={f.data.body}
                            onChange={(e) => f.setData("body", e.target.value)}
                        />
                        <small>
                            Plain text. Paragraph breaks are preserved; HTML is
                            removed.
                        </small>
                        <FieldError message={f.errors.body} />
                    </label>
                    {kind === "events" && (
                        <>
                            <div className="form-row">
                                <label>
                                    Starts at
                                    <input
                                        type="datetime-local"
                                        required
                                        value={f.data.starts_at}
                                        onChange={(e) =>
                                            f.setData(
                                                "starts_at",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <FieldError message={f.errors.starts_at} />
                                </label>
                                <label>
                                    Ends at
                                    <input
                                        type="datetime-local"
                                        value={f.data.ends_at}
                                        onChange={(e) =>
                                            f.setData("ends_at", e.target.value)
                                        }
                                    />
                                    <FieldError message={f.errors.ends_at} />
                                </label>
                            </div>
                            <label>
                                Venue
                                <input
                                    value={f.data.venue}
                                    maxLength={255}
                                    onChange={(e) =>
                                        f.setData("venue", e.target.value)
                                    }
                                />
                                <FieldError message={f.errors.venue} />
                            </label>
                        </>
                    )}
                </section>
                <aside className="form-panel publishing-panel">
                    <h2>Publication</h2>
                    <label>
                        Status
                        <select
                            value={f.data.status}
                            onChange={(e) =>
                                f.setData("status", e.target.value)
                            }
                        >
                            <option value="draft">Draft</option>
                            <option value="published">
                                Published / scheduled
                            </option>
                            <option value="archived">Archived</option>
                        </select>
                        <FieldError message={f.errors.status} />
                    </label>
                    {kind === "announcements" && (
                        <label>
                            Audience
                            <select
                                value={f.data.audience}
                                onChange={(e) =>
                                    f.setData("audience", e.target.value)
                                }
                            >
                                <option value="public">Public</option>
                                <option value="students">Students only</option>
                                <option value="both">
                                    Public and students
                                </option>
                            </select>
                            <FieldError message={f.errors.audience} />
                        </label>
                    )}
                    <label>
                        Release date & time
                        <input
                            type="datetime-local"
                            required={f.data.status === "published"}
                            value={f.data.published_at}
                            onChange={(e) =>
                                f.setData("published_at", e.target.value)
                            }
                        />
                        <small>
                            Times use your device timezone. Future releases stay
                            hidden until that time.
                        </small>
                        <FieldError message={f.errors.published_at} />
                    </label>
                    <label>
                        Expiry date (optional)
                        <input
                            type="datetime-local"
                            value={f.data.expires_at}
                            onChange={(e) =>
                                f.setData("expires_at", e.target.value)
                            }
                        />
                        <FieldError message={f.errors.expires_at} />
                    </label>
                    {confirm ? (
                        <div className="publish-confirm" role="alert">
                            <strong>Confirm publication</strong>
                            <p>
                                This saves “{f.data.title}” for{" "}
                                {f.data.audience === "students"
                                    ? "signed-in students"
                                    : "public visitors"}{" "}
                                at the selected release time.
                            </p>
                            <button
                                type="button"
                                className="btn btn-green"
                                onClick={save}
                                disabled={f.processing}
                            >
                                {f.processing ? "Saving…" : "Confirm & save"}
                            </button>
                            <button
                                className="text-button"
                                type="button"
                                onClick={() => setConfirm(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            className="btn btn-green"
                            disabled={f.processing}
                        >
                            <Save size={17} />
                            {f.processing ? "Saving…" : "Save content"}
                        </button>
                    )}
                    <p className="publishing-note">
                        Drafts and archived content are hidden from public and
                        student readers. Every saved change is recorded in the
                        audit log.
                    </p>
                </aside>
            </form>
        </PortalLayout>
    );
}
