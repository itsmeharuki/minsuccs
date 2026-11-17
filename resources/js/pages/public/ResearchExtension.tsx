import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowUpRight, CalendarDays, MapPin } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { ContentPager, Empty, SearchBox, date } from "@/components/shared";
import type { Content, ContentList, Shared } from "@/types";
import { ContentOutlines, ImageOutline } from "@/components/ContentOutlines";

export default function ResearchExtension({
    records,
    search,
    introPage,
}: {
    records: ContentList;
    search: string;
    introPage: Content | null;
}) {
    const title = introPage?.title || "Research & Extension";
    const { site } = usePage<Shared>().props;
    return (
        <PublicLayout>
            <Head title={title} />
            <section className="research-introduction">
                <div className="container-page">
                    <p className="public-eyebrow">
                        {site.branding.collegeName}
                    </p>
                    <h1>{title}</h1>
                    {introPage?.summary && <p>{introPage.summary}</p>}
                    {introPage?.body && (
                        <div className="prose-plain mt-3 text-sm">
                            {introPage.body}
                        </div>
                    )}
                    {introPage?.image && (
                        <img
                            src={introPage.image.url}
                            alt={introPage.image.alt}
                            className="mt-5 max-h-80 rounded-lg"
                        />
                    )}
                </div>
            </section>
            <section
                className="container-page py-8 sm:py-10"
                aria-label="Research and extension activities"
            >
                <SearchBox action="/research-extension" initial={search} />
                <p className="my-5 text-sm text-muted-foreground">
                    {records.total}{" "}
                    {records.total === 1 ? "activity" : "activities"}
                    {search && ` matching “${search}”`}
                </p>
                {records.items.length ? (
                    <ul className="research-activities">
                        {records.items.map((record) => (
                            <li key={record.slug}>
                                <Link
                                    href={`/research-extension/${record.slug}`}
                                    prefetch
                                    className="research-activity-card"
                                >
                                    {record.image ? (
                                        <div className="research-activity-photo">
                                            <img
                                                src={record.image.url}
                                                alt={record.image.alt}
                                                width={
                                                    record.image.width ?? 1200
                                                }
                                                height={
                                                    record.image.height ?? 900
                                                }
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        </div>
                                    ) : (
                                        <div className="research-activity-photo">
                                            <ImageOutline label="Activity image not yet provided" />
                                        </div>
                                    )}
                                    <div className="research-activity-copy">
                                        <p className="research-activity-type">
                                            {record.activityType === "research"
                                                ? "Research"
                                                : record.activityType ===
                                                    "extension"
                                                  ? "Extension"
                                                  : "Research & Extension"}
                                        </p>
                                        <h2>{record.title}</h2>
                                        <p className="research-activity-summary">
                                            {record.summary}
                                        </p>
                                        {(record.startsAt || record.venue) && (
                                            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
                                                {record.startsAt && (
                                                    <span className="inline-flex items-center gap-2">
                                                        <CalendarDays
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                        {date(record.startsAt)}
                                                    </span>
                                                )}
                                                {record.venue && (
                                                    <span className="inline-flex items-center gap-2">
                                                        <MapPin
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                        {record.venue}
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                        <span className="research-activity-read">
                                            View activity{" "}
                                            <ArrowUpRight
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                    </ul>
                ) : !search ? (
                    <ContentOutlines kind="research-extension" />
                ) : (
                    <Empty
                        kind="research-extension"
                        title={
                            search
                                ? "No matching activities"
                                : "No activities published yet"
                        }
                        text={
                            search
                                ? "Try another keyword to find an activity."
                                : "Research and extension activities will appear here once published."
                        }
                    />
                )}
                <ContentPager
                    records={records}
                    base="/research-extension"
                    search={search}
                />
            </section>
        </PublicLayout>
    );
}
