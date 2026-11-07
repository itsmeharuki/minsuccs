import { Link, usePage } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import {
    ContentCards,
    Panel,
    TextLink,
    SearchBox,
    peso,
} from "@/components/shared";
import type { ContentList, Shared, StudentFineSummary } from "@/types";

export default function StudentOverview({
    announcements,
    events,
    fineSummary,
    search = "",
}: {
    announcements?: ContentList;
    events?: ContentList;
    fineSummary?: StudentFineSummary;
    search?: string;
}) {
    const { auth } = usePage<Shared>().props;
    return (
        <>
            <section className="workspace-welcome">
                <div>
                    <p className="workspace-eyebrow">
                        College of Computer Studies
                    </p>
                    <h1>Hello, {auth.user?.name.split(" ")[0]}.</h1>
                    <p>View your fines, announcements and upcoming events.</p>
                </div>
            </section>
            <div className="workspace-quick-grid">
                <Link
                    href="/student/fines"
                    className="workspace-quick-card student-fines-card"
                    aria-label="View my fines"
                    prefetch
                >
                    <small>Outstanding fines</small>
                    <strong>{peso(fineSummary?.unpaid_total ?? 0)}</strong>
                    <p>
                        {fineSummary?.unpaid_count
                            ? `${fineSummary.unpaid_count} unpaid ${fineSummary.unpaid_count === 1 ? "record" : "records"}`
                            : "No unpaid fines on your account."}
                    </p>
                    <span>
                        View my fines <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
                <Link
                    href="/student/announcements"
                    className="workspace-quick-card student-announcements-card"
                    aria-label="View announcements"
                    prefetch
                >
                    <small>College announcements</small>
                    <strong>{announcements?.total ?? 0}</strong>
                    <p>Published updates available to you.</p>
                    <span>
                        View announcements <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
                <Link
                    href="/student/events"
                    className="workspace-quick-card"
                    prefetch
                >
                    <small>College events</small>
                    <strong>{events?.total ?? 0}</strong>
                    <p>Browse the college calendar and event details.</p>
                    <span>
                        View events <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
            </div>
            <div className="workspace-section-heading">
                <div>
                    <h2>From the college</h2>
                    <p>Keep up with announcements and upcoming events.</p>
                </div>
            </div>
            <div className="mb-5">
                <SearchBox action="/student/dashboard" initial={search} />
            </div>
            {search && (
                <p className="mb-4 text-sm text-muted-foreground">
                    Results for "{search}". Open View all to browse all matches.
                </p>
            )}
            <div className="workspace-update-grid">
                <Panel
                    className="student-updates-panel"
                    title={
                        search
                            ? "Matching announcements"
                            : "Latest announcements"
                    }
                    action={
                        <TextLink
                            href={`/student/announcements?q=${encodeURIComponent(search)}`}
                        >
                            View all
                        </TextLink>
                    }
                >
                    {announcements && (
                        <ContentCards
                            records={announcements}
                            prefix="/student"
                            compact={!search}
                            emptyTitle={
                                search ? "No matching updates" : undefined
                            }
                            emptyText={
                                search
                                    ? "Try another keyword or clear your search."
                                    : undefined
                            }
                        />
                    )}
                </Panel>
                <Panel
                    className="student-updates-panel"
                    title={search ? "Matching events" : "Upcoming events"}
                    action={
                        <TextLink
                            href={`/student/events?q=${encodeURIComponent(search)}`}
                        >
                            View all
                        </TextLink>
                    }
                >
                    {events && (
                        <ContentCards
                            records={events}
                            prefix="/student"
                            compact={!search}
                            emptyTitle={
                                search ? "No matching updates" : undefined
                            }
                            emptyText={
                                search
                                    ? "Try another keyword or clear your search."
                                    : undefined
                            }
                        />
                    )}
                </Panel>
            </div>
        </>
    );
}
