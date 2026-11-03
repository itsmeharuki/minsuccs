import { Link } from "@inertiajs/react";
import { date, Empty, TextLink } from "@/components/shared";
import type { ContentList } from "@/types";

function UpdateList({ records }: { records: ContentList }) {
    return (
        <ul className="updates-list">
            {records.items.slice(0, 3).map((record, index) => (
                <li key={record.slug}>
                    <Link
                        href={`/${record.kind}/${record.slug}`}
                        prefetch
                        className="update-story group"
                    >
                        {index === 0 && record.image && (
                            <img
                                src={record.image.url}
                                alt={record.image.alt}
                                width={record.image.width ?? 800}
                                height={record.image.height ?? 600}
                                loading="lazy"
                                decoding="async"
                                className="update-cover"
                            />
                        )}
                        <div className="update-copy">
                            {(record.startsAt || record.publishedAt) && (
                                <time
                                    dateTime={
                                        record.startsAt ??
                                        record.publishedAt ??
                                        undefined
                                    }
                                >
                                    {date(
                                        record.startsAt || record.publishedAt,
                                    )}
                                </time>
                            )}
                            <h4>{record.title}</h4>
                            <p>{record.summary}</p>
                            {record.venue && (
                                <span className="update-venue">
                                    {record.venue}
                                </span>
                            )}
                            <span className="update-read">
                                {record.kind === "events"
                                    ? "View event"
                                    : "Read announcement"}
                            </span>
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

export default function CollegeUpdates({
    heading,
    announcements,
    events,
}: {
    heading: string;
    announcements: ContentList;
    events: ContentList;
}) {
    return (
        <section
            aria-labelledby="college-updates-heading"
            className="college-updates py-12 sm:py-20"
        >
            <div className="container-page">
                <div className="updates-intro">
                    <p className="public-eyebrow">Around the college</p>
                    <h2 id="college-updates-heading">{heading}</h2>
                </div>
                <div className="updates-grid">
                    <article className="updates-panel">
                        <div className="updates-panel-heading">
                            <h3>Latest announcements</h3>
                            <TextLink href="/announcements">
                                All announcements
                            </TextLink>
                        </div>
                        {announcements.items.length ? (
                            <UpdateList records={announcements} />
                        ) : (
                            <Empty
                                kind="announcements"
                                title="No announcements yet"
                                text="Check back for the latest notices from the college."
                            />
                        )}
                    </article>
                    <article className="updates-panel">
                        <div className="updates-panel-heading">
                            <h3>Upcoming events</h3>
                            <TextLink href="/events">All events</TextLink>
                        </div>
                        {events.items.length ? (
                            <UpdateList records={events} />
                        ) : (
                            <Empty
                                kind="events"
                                title="No upcoming events"
                                text="New dates and event details will be shared here."
                            />
                        )}
                    </article>
                </div>
            </div>
        </section>
    );
}
