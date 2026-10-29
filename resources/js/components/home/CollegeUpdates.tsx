import { useEffect, useRef, useState } from "react";
import { ContentCards, TextLink } from "@/components/shared";
import type { ContentList } from "@/types";

export default function CollegeUpdates({
    heading,
    announcements,
    events,
}: {
    heading: string;
    announcements: ContentList;
    events: ContentList;
}) {
    const ref = useRef<HTMLElement>(null);
    const [revealed, setRevealed] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                setRevealed(entry.isIntersecting);
            },
            { threshold: 0.15 },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);

    return (
        <section
            ref={ref}
            aria-labelledby="college-updates-heading"
            className="college-updates border-y bg-ccs-soft py-10 sm:py-16"
            data-revealed={revealed}
        >
            <div className="container-page">
                <div className="mb-6 flex flex-col items-start justify-between gap-3 sm:mb-8 sm:flex-row sm:items-center">
                    <h2
                        id="college-updates-heading"
                        className="text-[1.625rem] leading-tight font-semibold sm:text-3xl"
                    >
                        {heading}
                    </h2>
                    <TextLink href="/announcements">All announcements</TextLink>
                </div>
                <div className="overflow-hidden rounded-xl border bg-white md:grid md:grid-cols-[1.2fr_1fr]">
                    <article className="updates-panel flex min-w-0 flex-col px-5 py-6 sm:p-8">
                        <div className="mb-5 border-b pb-4">
                            <span
                                aria-hidden="true"
                                className="mb-4 block h-0.5 w-8 bg-ccs-yellow"
                            />
                            <h3 className="text-lg font-semibold">
                                Latest announcements
                            </h3>
                        </div>
                        {announcements.items.length ? (
                            <ContentCards records={announcements} compact />
                        ) : (
                            <div className="flex min-h-36 flex-1 flex-col justify-center py-5 sm:min-h-44">
                                <p className="font-medium text-ccs-green-deep">
                                    No announcements yet
                                </p>
                                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                                    College notices will appear here when
                                    published.
                                </p>
                            </div>
                        )}
                    </article>
                    <article className="updates-panel flex min-w-0 flex-col border-t bg-ccs-soft/40 px-5 py-6 sm:p-8 md:border-t-0 md:border-l">
                        <div className="mb-5 border-b pb-4">
                            <span
                                aria-hidden="true"
                                className="mb-4 block h-0.5 w-8 bg-ccs-green"
                            />
                            <h3 className="text-lg font-semibold">
                                Upcoming events
                            </h3>
                        </div>
                        {events.items.length ? (
                            <ContentCards records={events} compact />
                        ) : (
                            <div className="flex min-h-36 flex-1 flex-col justify-center py-5 sm:min-h-44">
                                <p className="font-medium text-ccs-green-deep">
                                    No upcoming events
                                </p>
                                <p className="mt-2 max-w-xs text-sm leading-relaxed text-muted-foreground">
                                    New dates and event details will be posted
                                    here.
                                </p>
                            </div>
                        )}
                        <div className="mt-4 border-t pt-3">
                            <TextLink href="/events">View all events</TextLink>
                        </div>
                    </article>
                </div>
            </div>
        </section>
    );
}
