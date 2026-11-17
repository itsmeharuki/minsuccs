import { Link } from "@inertiajs/react";
import { ArrowUpRight, CalendarDays, MapPin, Megaphone } from "lucide-react";
import { ContentPager, date, Empty, SearchBox } from "@/components/shared";
import type { ContentList } from "@/types";

export default function StudentUpdates({
    records,
    section,
    search,
}: {
    records: ContentList;
    section: string;
    search: string;
}) {
    const isEvent = section === "events";
    const Icon = isEvent ? CalendarDays : Megaphone;
    const noun = isEvent ? "event" : "announcement";
    return (
        <section
            className={`student-update-feed student-update-feed-${section}`}
        >
            <div className="student-update-tools">
                <SearchBox action={`/student/${section}`} initial={search} />
                <p className="student-update-results" role="status">
                    {records.total} {noun}
                    {records.total === 1 ? "" : "s"}
                    {search ? ` matching “${search}”` : " published"}
                </p>
            </div>
            {!records.items.length ? (
                <Empty
                    title={
                        search
                            ? "No matching updates"
                            : `No ${section} published`
                    }
                    text={
                        search
                            ? "Try another keyword or clear your search."
                            : `College ${section} will appear here when published.`
                    }
                />
            ) : (
                <ul className="student-update-list">
                    {records.items.map((record) => (
                        <li key={record.slug}>
                            <Link
                                href={`/student/${record.kind}/${record.slug}`}
                                prefetch
                                className="student-update-story"
                            >
                                <div className="student-update-media">
                                    {record.image ? (
                                        <img
                                            src={record.image.url}
                                            alt={record.image.alt}
                                            width={record.image.width ?? 800}
                                            height={record.image.height ?? 600}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    ) : (
                                        <Icon aria-hidden="true" />
                                    )}
                                </div>
                                <div className="student-update-copy">
                                    <div className="student-update-meta">
                                        {isEvent && record.startsAt ? (
                                            <time
                                                className="student-event-date"
                                                dateTime={record.startsAt}
                                            >
                                                <span>
                                                    {new Intl.DateTimeFormat(
                                                        "en-PH",
                                                        {
                                                            month: "short",
                                                            timeZone:
                                                                "Asia/Manila",
                                                        },
                                                    ).format(
                                                        new Date(
                                                            record.startsAt,
                                                        ),
                                                    )}
                                                </span>
                                                <strong>
                                                    {new Intl.DateTimeFormat(
                                                        "en-PH",
                                                        {
                                                            day: "2-digit",
                                                            timeZone:
                                                                "Asia/Manila",
                                                        },
                                                    ).format(
                                                        new Date(
                                                            record.startsAt,
                                                        ),
                                                    )}
                                                </strong>
                                            </time>
                                        ) : (
                                            <span className="student-notice-icon">
                                                <Icon aria-hidden="true" />
                                            </span>
                                        )}
                                        <div>
                                            <span className="student-update-kind">
                                                {isEvent
                                                    ? "College event"
                                                    : "College announcement"}
                                            </span>
                                            <time
                                                dateTime={
                                                    record.startsAt ||
                                                    record.publishedAt ||
                                                    undefined
                                                }
                                            >
                                                {date(
                                                    record.startsAt ||
                                                        record.publishedAt,
                                                )}
                                            </time>
                                        </div>
                                    </div>
                                    <h2>{record.title.normalize("NFKC")}</h2>
                                    {record.summary && (
                                        <p className="student-update-summary">
                                            {record.summary.normalize("NFKC")}
                                        </p>
                                    )}
                                    {isEvent && record.venue && (
                                        <p className="student-update-venue">
                                            <MapPin aria-hidden="true" />
                                            {record.venue.normalize("NFKC")}
                                        </p>
                                    )}
                                    <span className="student-update-action">
                                        {isEvent
                                            ? "View event details"
                                            : "Read announcement"}
                                        <ArrowUpRight aria-hidden="true" />
                                    </span>
                                </div>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
            <ContentPager
                records={records}
                base={`/student/${section}`}
                search={search}
            />
        </section>
    );
}
