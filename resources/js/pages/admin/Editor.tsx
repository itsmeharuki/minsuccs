import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Save } from "lucide-react";
import { useState } from "react";
import PortalLayout from "@/layouts/PortalLayout";
import { labels, Field, PageHeader, Panel } from "@/components/shared";
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { Editorial } from "@/types";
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
    const invalid = (key: keyof typeof f.data) =>
        f.errors[key] ? true : undefined;
    return (
        <PortalLayout
            section={kind}
            title={record ? "Edit content" : "Create content"}
        >
            <Link
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-ccs-green"
                href={`/admin/${kind}`}
            >
                <ArrowLeft className="size-4" />
                Back to {labels[kind].toLowerCase()}
            </Link>
            <div className="mb-8">
                <PageHeader
                    title={record ? "Edit content" : "Create content"}
                    text="Use approved college information. Keep student records and grades out of public content."
                />
            </div>
            <form
                className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (f.data.status === "published") setConfirm(true);
                    else save();
                }}
            >
                <Panel title="Content details">
                    <div className="grid gap-5">
                        <Field id="title" label="Title" error={f.errors.title}>
                            <Input
                                id="title"
                                required
                                maxLength={180}
                                value={f.data.title}
                                aria-invalid={invalid("title")}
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
                        </Field>
                        <Field
                            id="slug"
                            label="URL slug"
                            error={f.errors.slug}
                            hint={
                                kind === "pages"
                                    ? "Use about, contact, privacy, or accessibility for the built-in public pages."
                                    : "Use a short, unique URL with letters, numbers, and hyphens."
                            }
                        >
                            <Input
                                id="slug"
                                required
                                maxLength={180}
                                pattern="[a-zA-Z0-9_-]+"
                                value={f.data.slug}
                                aria-invalid={invalid("slug")}
                                onChange={(e) => {
                                    setSlugEdited(true);
                                    f.setData("slug", e.target.value);
                                }}
                            />
                        </Field>
                        <Field
                            id="summary"
                            label="Short summary"
                            error={f.errors.summary}
                        >
                            <Textarea
                                id="summary"
                                required
                                rows={3}
                                maxLength={500}
                                value={f.data.summary}
                                aria-invalid={invalid("summary")}
                                onChange={(e) =>
                                    f.setData("summary", e.target.value)
                                }
                            />
                        </Field>
                        <Field
                            id="body"
                            label="Body"
                            error={f.errors.body}
                            hint="Plain text. Paragraph breaks are preserved; HTML is removed."
                        >
                            <Textarea
                                id="body"
                                required
                                rows={14}
                                maxLength={30000}
                                value={f.data.body}
                                aria-invalid={invalid("body")}
                                onChange={(e) =>
                                    f.setData("body", e.target.value)
                                }
                            />
                        </Field>
                        {kind === "events" && (
                            <>
                                <div className="grid gap-5 sm:grid-cols-2">
                                    <Field
                                        id="starts_at"
                                        label="Starts at"
                                        error={f.errors.starts_at}
                                    >
                                        <Input
                                            id="starts_at"
                                            type="datetime-local"
                                            required
                                            value={f.data.starts_at}
                                            aria-invalid={invalid("starts_at")}
                                            onChange={(e) =>
                                                f.setData(
                                                    "starts_at",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                    <Field
                                        id="ends_at"
                                        label="Ends at"
                                        error={f.errors.ends_at}
                                    >
                                        <Input
                                            id="ends_at"
                                            type="datetime-local"
                                            value={f.data.ends_at}
                                            aria-invalid={invalid("ends_at")}
                                            onChange={(e) =>
                                                f.setData(
                                                    "ends_at",
                                                    e.target.value,
                                                )
                                            }
                                        />
                                    </Field>
                                </div>
                                <Field
                                    id="venue"
                                    label="Venue"
                                    error={f.errors.venue}
                                >
                                    <Input
                                        id="venue"
                                        value={f.data.venue}
                                        maxLength={255}
                                        aria-invalid={invalid("venue")}
                                        onChange={(e) =>
                                            f.setData("venue", e.target.value)
                                        }
                                    />
                                </Field>
                            </>
                        )}
                    </div>
                </Panel>
                <Panel title="Publication" className="lg:sticky lg:top-24">
                    <div className="grid gap-5">
                        <Field
                            id="status"
                            label="Status"
                            error={f.errors.status}
                        >
                            <NativeSelect
                                id="status"
                                value={f.data.status}
                                onChange={(e) =>
                                    f.setData("status", e.target.value)
                                }
                            >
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
                        </Field>
                        {kind === "announcements" && (
                            <Field
                                id="audience"
                                label="Audience"
                                error={f.errors.audience}
                            >
                                <NativeSelect
                                    id="audience"
                                    value={f.data.audience}
                                    onChange={(e) =>
                                        f.setData("audience", e.target.value)
                                    }
                                >
                                    <NativeSelectOption value="public">
                                        Public
                                    </NativeSelectOption>
                                    <NativeSelectOption value="students">
                                        Students only
                                    </NativeSelectOption>
                                    <NativeSelectOption value="both">
                                        Public and students
                                    </NativeSelectOption>
                                </NativeSelect>
                            </Field>
                        )}
                        <Field
                            id="published_at"
                            label="Release date & time"
                            error={f.errors.published_at}
                            hint="Times use your device timezone. Future releases stay hidden until that time."
                        >
                            <Input
                                id="published_at"
                                type="datetime-local"
                                required={f.data.status === "published"}
                                value={f.data.published_at}
                                aria-invalid={invalid("published_at")}
                                onChange={(e) =>
                                    f.setData("published_at", e.target.value)
                                }
                            />
                        </Field>
                        <Field
                            id="expires_at"
                            label="Expiry date (optional)"
                            error={f.errors.expires_at}
                        >
                            <Input
                                id="expires_at"
                                type="datetime-local"
                                value={f.data.expires_at}
                                aria-invalid={invalid("expires_at")}
                                onChange={(e) =>
                                    f.setData("expires_at", e.target.value)
                                }
                            />
                        </Field>
                        <Button
                            variant="green"
                            size="lg"
                            disabled={f.processing}
                        >
                            <Save />
                            {f.processing ? "Saving…" : "Save content"}
                        </Button>
                        <p className="text-xs text-muted-foreground">
                            Drafts and archived content are hidden from public
                            and student readers. Every saved change is recorded
                            in the audit log.
                        </p>
                    </div>
                </Panel>
            </form>
            <AlertDialog open={confirm} onOpenChange={setConfirm}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Confirm publication</AlertDialogTitle>
                        <AlertDialogDescription>
                            This saves “{f.data.title}” for{" "}
                            {f.data.audience === "students"
                                ? "signed-in students"
                                : "public visitors"}{" "}
                            at the selected release time.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <Button
                            variant="green"
                            onClick={save}
                            disabled={f.processing}
                        >
                            {f.processing ? "Saving…" : "Confirm & save"}
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </PortalLayout>
    );
}
