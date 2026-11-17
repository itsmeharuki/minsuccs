import { Link, useForm } from "@inertiajs/react";
import { useState } from "react";
import StudentConfirmation from "@/components/student/StudentConfirmation";
import { ImageOutline } from "@/components/ContentOutlines";
import {
    CalendarDays,
    BookOpen,
    Megaphone,
    Newspaper,
    Image,
    Users,
    ChevronLeft,
    ChevronRight,
    MapPin,
    Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import type { Content, ContentList, Pagination } from "@/types";
export const labels: Record<string, string> = {
    programs: "Academic programs",
    faculty: "Faculty & staff",
    announcements: "Announcements",
    news: "News",
    events: "Events",
    gallery: "Campus gallery",
    "research-extension": "Research & Extension",
    pages: "Public pages",
    "audit-logs": "Audit logs",
    students: "Students",
    dashboard: "Overview",
    profile: "My profile",
    settings: "Account settings",
    fines: "Fines",
};
const zone = "Asia/Manila";
const pesoFormat = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: "PHP",
});
export function peso(value: string | number) {
    return pesoFormat.format(Number(value));
}
export function date(value: string | null) {
    return value
        ? new Intl.DateTimeFormat("en-PH", {
              month: "short",
              day: "numeric",
              year: "numeric",
              timeZone: zone,
          }).format(new Date(value))
        : "";
}
function dayParts(value: string) {
    const d = new Date(value);
    const part = (o: Intl.DateTimeFormatOptions) =>
        new Intl.DateTimeFormat("en-PH", { ...o, timeZone: zone }).format(d);
    return { month: part({ month: "short" }), day: part({ day: "numeric" }) };
}
export function TextLink({
    href,
    children,
    className,
}: {
    href: string;
    children: React.ReactNode;
    className?: string;
}) {
    return (
        <Link
            href={href}
            prefetch
            className={cn(
                "inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ccs-green underline decoration-ccs-yellow decoration-2 underline-offset-[6px] transition-colors hover:text-ccs-green-deep hover:decoration-ccs-orange",
                className,
            )}
        >
            {children}
        </Link>
    );
}
export function PageHeader({
    title,
    text,
    children,
}: {
    title: React.ReactNode;
    text?: React.ReactNode;
    children?: React.ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 max-w-2xl">
                <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
                {text && (
                    <p className="mt-2 text-base text-muted-foreground">
                        {text}
                    </p>
                )}
            </div>
            {children}
        </div>
    );
}
export function Panel({
    title,
    action,
    flush = false,
    className,
    children,
}: {
    title?: string;
    action?: React.ReactNode;
    flush?: boolean;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <section
            className={cn(
                "overflow-hidden rounded-xl border bg-white",
                !flush && "p-5 sm:p-6",
                className,
            )}
        >
            {title && (
                <div
                    className={cn(
                        "mb-4 flex items-center justify-between gap-4",
                        flush && "px-5 pt-5 sm:px-6",
                    )}
                >
                    <h2 className="text-lg font-semibold">{title}</h2>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}
const statusStyles: Record<string, string> = {
    published: "border-ccs-green/30 bg-ccs-green-soft text-ccs-green-deep",
    scheduled: "border-ccs-yellow bg-[#fffaeb] text-[#7a5300]",
    draft: "border-border bg-muted text-muted-foreground",
    archived: "border-border bg-white text-muted-foreground",
    active: "border-ccs-green/30 bg-ccs-green-soft text-ccs-green-deep",
    inactive: "border-border bg-muted text-muted-foreground",
    unpaid: "border-ccs-orange/40 bg-[#fdf0e1] text-[#8a3d06]",
    paid: "border-ccs-green/30 bg-ccs-green-soft text-ccs-green-deep",
    waived: "border-border bg-white text-muted-foreground",
};
export function StatusBadge({ status }: { status: string }) {
    return (
        <Badge
            variant="outline"
            className={cn("capitalize", statusStyles[status.toLowerCase()])}
        >
            {status}
        </Badge>
    );
}
export function Empty({
    title = "Nothing published yet",
    text = "Check back for updates from the college.",
    className,
    kind,
}: {
    title?: string;
    text?: string;
    className?: string;
    kind?: string;
}) {
    const Icon =
        (
            {
                announcements: Megaphone,
                news: Newspaper,
                events: CalendarDays,
                programs: BookOpen,
                faculty: Users,
                gallery: Image,
            } as Record<string, typeof BookOpen>
        )[kind ?? ""] ?? BookOpen;
    return (
        <div
            className={cn(
                "content-empty rounded-lg border bg-ccs-soft px-5 py-8 text-center",
                !kind && "border-dashed",
                className,
            )}
        >
            {kind && (
                <span
                    className="empty-symbol mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl border border-ccs-orange/25 bg-white text-[#a95313]"
                    aria-hidden="true"
                >
                    <Icon className="size-5" />
                </span>
            )}
            <h3 className="font-display text-base font-semibold">{title}</h3>
            {text && (
                <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                    {text}
                </p>
            )}
        </div>
    );
}
function DateBlock({ value }: { value: string }) {
    const { month, day } = dayParts(value);
    return (
        <span className="flex w-12 shrink-0 flex-col items-center rounded-md border bg-white py-1 leading-none">
            <span className="text-[0.7rem] font-semibold text-ccs-green">
                {month}
            </span>
            <span className="font-display text-xl font-semibold text-ccs-green-deep">
                {day}
            </span>
        </span>
    );
}
export function ContentCards({
    records,
    prefix = "",
    compact = false,
    emptyTitle,
    emptyText,
    emptyKind,
    outlineMissingMedia = false,
}: {
    records: ContentList;
    prefix?: string;
    compact?: boolean;
    emptyTitle?: string;
    emptyText?: string;
    emptyKind?: string;
    outlineMissingMedia?: boolean;
}) {
    if (!records.items.length)
        return (
            <Empty
                kind={emptyKind}
                title={
                    emptyTitle ??
                    (compact ? "No updates posted" : "Nothing published yet")
                }
                text={
                    emptyText ??
                    "Approved college updates will appear here once published."
                }
            />
        );
    if (compact)
        return (
            <ul className="divide-y">
                {records.items.slice(0, 3).map((record) => (
                    <li key={record.slug}>
                        <Link
                            href={`${prefix}/${record.kind}/${record.slug}`}
                            prefetch
                            className="group flex gap-4 py-4 first:pt-0"
                        >
                            {record.image && !record.startsAt && (
                                <img
                                    src={record.image.url}
                                    alt={record.image.alt}
                                    width="72"
                                    height="56"
                                    loading="lazy"
                                    decoding="async"
                                    className="h-14 w-18 shrink-0 rounded object-cover"
                                />
                            )}
                            {record.startsAt && (
                                <DateBlock value={record.startsAt} />
                            )}
                            <span className="min-w-0">
                                {!record.startsAt && record.publishedAt && (
                                    <time className="text-xs text-muted-foreground">
                                        {date(record.publishedAt)}
                                    </time>
                                )}
                                <span className="block font-semibold text-foreground group-hover:text-ccs-green group-hover:underline">
                                    {record.title}
                                </span>
                                <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                                    {record.summary}
                                </span>
                                {record.venue && (
                                    <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                                        <MapPin
                                            className="size-3"
                                            aria-hidden
                                        />
                                        {record.venue}
                                    </span>
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        );
    return (
        <div className="content-card-grid grid gap-x-8 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {records.items.slice(0, 9).map((record) => (
                <Link
                    key={record.slug}
                    href={`${prefix}/${record.kind}/${record.slug}`}
                    prefetch
                    className="content-card group flex flex-col gap-2 border-t-2 border-border py-5 transition-colors hover:border-ccs-yellow"
                >
                    {record.image ? (
                        <img
                            src={record.image.url}
                            alt={record.image.alt}
                            width={record.image.width ?? 800}
                            height={record.image.height ?? 600}
                            loading="lazy"
                            decoding="async"
                            className={cn(
                                "mb-2 w-full rounded-lg object-cover",
                                record.kind === "faculty"
                                    ? "aspect-[4/5] object-top"
                                    : "aspect-[16/10]",
                            )}
                        />
                    ) : outlineMissingMedia ? (
                        <ImageOutline />
                    ) : null}
                    <span className="text-xs font-medium text-muted-foreground">
                        {record.kind === "faculty"
                            ? record.position || labels[record.kind]
                            : record.startsAt
                              ? date(record.startsAt)
                              : date(record.publishedAt) || labels[record.kind]}
                    </span>
                    <h3 className="text-lg font-semibold leading-snug group-hover:underline group-hover:decoration-ccs-yellow group-hover:decoration-2 group-hover:underline-offset-4">
                        {record.title}
                    </h3>
                    <p className="line-clamp-3 text-sm text-muted-foreground">
                        {record.summary}
                    </p>
                    {record.venue && (
                        <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <MapPin className="size-3" aria-hidden />
                            {record.venue}
                        </span>
                    )}
                </Link>
            ))}
        </div>
    );
}
function PagerNav({
    page,
    last,
    prev,
    next,
}: {
    page: number;
    last: number;
    prev: string | null;
    next: string | null;
}) {
    return (
        <nav
            className="mt-6 flex items-center justify-between gap-3 border-t pt-4"
            aria-label="Pagination"
        >
            {prev ? (
                <Button variant="outline" size="sm" asChild>
                    <Link href={prev} preserveScroll={false}>
                        <ChevronLeft />
                        Previous
                    </Link>
                </Button>
            ) : (
                <span />
            )}
            <span className="text-sm text-muted-foreground">
                Page {page} of {last}
            </span>
            {next ? (
                <Button variant="outline" size="sm" asChild>
                    <Link href={next}>
                        Next
                        <ChevronRight />
                    </Link>
                </Button>
            ) : (
                <span />
            )}
        </nav>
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
    const url = (page: number) =>
        `${base}?page=${page}&q=${encodeURIComponent(search)}`;
    return records.lastPage > 1 ? (
        <PagerNav
            page={records.page}
            last={records.lastPage}
            prev={records.page > 1 ? url(records.page - 1) : null}
            next={
                records.page < records.lastPage ? url(records.page + 1) : null
            }
        />
    ) : null;
}
export function Pager<T>({ records }: { records: Pagination<T> }) {
    return records.last_page > 1 ? (
        <PagerNav
            page={records.current_page}
            last={records.last_page}
            prev={records.prev_page_url}
            next={records.next_page_url}
        />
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
        <form
            className="flex flex-col gap-2 sm:flex-row"
            action={action}
            method="get"
            role="search"
        >
            <div className="relative flex-1">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden
                />
                <Input
                    aria-label="Search"
                    name="q"
                    type="search"
                    placeholder="Search by keyword"
                    defaultValue={initial}
                    maxLength={120}
                    className="h-10 bg-white pl-9"
                />
            </div>
            {children}
            <Button variant="green" type="submit">
                Search
            </Button>
        </form>
    );
}
export function Article({ record }: { record: Content }) {
    return (
        <article
            className={`public-article public-article-${record.kind} max-w-3xl`}
        >
            <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-ccs-green">
                    {record.activityType === "research"
                        ? "Research"
                        : record.activityType === "extension"
                          ? "Extension"
                          : labels[record.kind]}
                </span>
                {record.publishedAt &&
                    !["faculty", "programs", "pages"].includes(record.kind) && (
                        <>
                            <span aria-hidden> / </span>
                            <time>{date(record.publishedAt)}</time>
                        </>
                    )}
            </p>
            <h1 className="mt-3 text-3xl font-semibold leading-tight sm:text-[2.5rem]">
                {record.title}
            </h1>
            {record.position && (
                <p className="mt-2 font-medium text-ccs-green">
                    {record.position}
                </p>
            )}
            {record.image &&
                (record.kind !== "gallery" || !record.images?.length) && (
                    <figure
                        className={cn(
                            "mt-6",
                            record.kind === "faculty" && "max-w-sm",
                        )}
                    >
                        <img
                            src={record.image.url}
                            alt={record.image.alt}
                            width={record.image.width ?? 1200}
                            height={record.image.height ?? 800}
                            decoding="async"
                            className={cn(
                                "w-full rounded-lg",
                                record.kind === "faculty"
                                    ? "aspect-[4/5] object-contain object-top"
                                    : "h-auto object-contain",
                            )}
                        />
                        {record.image.caption && (
                            <figcaption className="mt-2 text-sm text-muted-foreground">
                                {record.image.caption}
                            </figcaption>
                        )}
                    </figure>
                )}
            <p className="mt-4 text-lg text-muted-foreground">
                {record.summary}
            </p>
            {(record.startsAt || record.venue) && (
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border-l-4 border-ccs-yellow bg-ccs-soft px-4 py-3 text-sm">
                    {record.startsAt && (
                        <span className="flex items-center gap-2 font-medium">
                            <CalendarDays
                                className="size-4 text-ccs-green"
                                aria-hidden
                            />
                            {record.kind === "research-extension"
                                ? date(record.startsAt)
                                : new Intl.DateTimeFormat("en-PH", {
                                      dateStyle: "medium",
                                      timeStyle: "short",
                                      timeZone: zone,
                                  }).format(new Date(record.startsAt))}
                            {record.endsAt && (
                                <>
                                    {" "}
                                    –{" "}
                                    {new Intl.DateTimeFormat("en-PH", {
                                        dateStyle: "medium",
                                        timeStyle: "short",
                                        timeZone: zone,
                                    }).format(new Date(record.endsAt))}
                                </>
                            )}
                        </span>
                    )}
                    {record.venue && (
                        <span className="flex items-center gap-2">
                            <MapPin
                                className="size-4 text-ccs-green"
                                aria-hidden
                            />
                            {record.venue}
                        </span>
                    )}
                </div>
            )}
            <div className="prose-plain mt-8 border-t pt-8">{record.body}</div>
            {record.images?.length > 0 && (
                <div className="mt-8 grid gap-6 sm:grid-cols-2">
                    {record.images.map((image) => (
                        <figure key={image.url}>
                            <img
                                src={image.url}
                                alt={image.alt}
                                width={image.width ?? 1000}
                                height={image.height ?? 750}
                                loading="lazy"
                                decoding="async"
                                className="w-full rounded-lg"
                            />
                            {image.caption && (
                                <figcaption className="mt-2 text-sm text-muted-foreground">
                                    {image.caption}
                                </figcaption>
                            )}
                        </figure>
                    ))}
                </div>
            )}
        </article>
    );
}
export function Field({
    label,
    error,
    hint,
    children,
    id,
}: {
    label: string;
    error?: string;
    hint?: React.ReactNode;
    children: React.ReactNode;
    id: string;
}) {
    return (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            {children}
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            <FieldError message={error} />
        </div>
    );
}
export function PasswordForm({
    confirmChanges = false,
}: {
    confirmChanges?: boolean;
}) {
    const [confirmationOpen, setConfirmationOpen] = useState(false);
    const f = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });
    const fields = [
        ["current_password", "Current password", "current-password"],
        ["password", "New password", "new-password"],
        ["password_confirmation", "Confirm new password", "new-password"],
    ] as const;
    const save = () => {
        if (f.processing) return;
        f.put("/account/password", { onSuccess: () => f.reset() });
    };
    return (
        <form
            className="grid w-full gap-5 rounded-xl border bg-white p-5 sm:p-6"
            onSubmit={(e) => {
                e.preventDefault();
                if (confirmChanges) setConfirmationOpen(true);
                else save();
            }}
        >
            <div>
                <h2 className="text-xl font-semibold">Update password</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    Use at least 12 characters with uppercase, lowercase, and a
                    number.
                </p>
            </div>
            {fields.map(([key, label, auto]) => (
                <Field key={key} id={key} label={label} error={f.errors[key]}>
                    <Input
                        id={key}
                        type="password"
                        autoComplete={auto}
                        value={f.data[key]}
                        onChange={(e) => f.setData(key, e.target.value)}
                        aria-invalid={!!f.errors[key] || undefined}
                        required
                    />
                </Field>
            ))}
            <Button
                variant={confirmChanges ? "default" : "green"}
                className={cn(
                    "w-fit",
                    confirmChanges && "student-password-submit",
                )}
                disabled={f.processing}
            >
                {f.processing ? "Saving…" : "Update password"}
            </Button>
            {confirmChanges && (
                <StudentConfirmation
                    open={confirmationOpen}
                    onOpenChange={setConfirmationOpen}
                    title="Update your password?"
                    description="Your new password will be used the next time you sign in."
                    action="Confirm update"
                    busy={f.processing}
                    onConfirm={save}
                />
            )}
        </form>
    );
}
export function FieldError({ message }: { message?: string }) {
    return message ? (
        <p className="text-sm font-medium text-destructive" role="alert">
            {message}
        </p>
    ) : null;
}
