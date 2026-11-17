import { Link, usePage } from "@inertiajs/react";
import { ArrowRight, ReceiptText, Megaphone } from "lucide-react";
import {
    ContentCards,
    Panel,
    TextLink,
    SearchBox,
    peso,
    date,
    StatusBadge,
} from "@/components/shared";
import type { ContentList, FineRow, Shared, StudentFineSummary } from "@/types";

export default function StudentOverview({
    announcements,
    events,
    fineSummary,
    finePreview = [],
    search = "",
    profile,
}: {
    announcements?: ContentList;
    events?: ContentList;
    fineSummary?: StudentFineSummary;
    finePreview?: FineRow[];
    search?: string;
    profile?: {
        program: string | null;
        year_level: number | null;
        student_number: string;
    } | null;
}) {
    const { auth } = usePage<Shared>().props;
    return (
        <>
            <section
                className="student-overview-banner"
                aria-label="Student overview"
            >
                <div className="relative">
                    <div className="student-overview-photo">
                        {auth.user?.avatar ? (
                            <img src={auth.user.avatar} alt="" />
                        ) : (
                            <span>
                                {auth.user?.name
                                    .split(" ")
                                    .map((part) => part[0])
                                    .slice(0, 2)
                                    .join("")}
                            </span>
                        )}
                    </div>
                </div>
                <div className="min-w-0">
                    <h1>{auth.user?.name}</h1>
                    <div className="student-overview-details">
                        <p>{auth.user?.email}</p>
                        {profile?.program && <p>{profile.program}</p>}
                        {profile?.year_level && (
                            <p>
                                {(
                                    {
                                        1: "First Year",
                                        2: "Second Year",
                                        3: "Third Year",
                                        4: "Fourth Year",
                                    } as Record<number, string>
                                )[profile.year_level] ??
                                    `Year ${profile.year_level}`}
                            </p>
                        )}
                        {profile?.student_number && (
                            <p>{profile.student_number}</p>
                        )}
                    </div>
                </div>
            </section>
            <div className="student-overview-actions">
                <Link
                    href="/student/profile#edit-profile"
                    className="student-update-profile-link"
                >
                    Update profile
                </Link>
            </div>
            <div className="student-services-heading">
                <h2>Student services</h2>
            </div>
            <div className="workspace-quick-grid">
                <Link
                    href="/student/fines"
                    className="workspace-quick-card student-fines-card"
                    aria-label="View my fines"
                    prefetch={["hover", "click"]}
                    cacheFor="10s"
                >
                    <div className="student-card-top">
                        <ReceiptText aria-hidden="true" />
                    </div>
                    <strong>My fines</strong>
                    <p>
                        {fineSummary?.unpaid_count
                            ? `${fineSummary.unpaid_count} unpaid ${fineSummary.unpaid_count === 1 ? "record" : "records"}`
                            : "No unpaid fines on your account."}
                    </p>
                    <span>
                        {peso(fineSummary?.unpaid_total ?? 0)}{" "}
                        <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
                <Link
                    href="/student/announcements"
                    className="workspace-quick-card student-announcements-card"
                    aria-label="View announcements"
                    prefetch={["hover", "click"]}
                    cacheFor="10s"
                >
                    <div className="student-card-top">
                        <Megaphone aria-hidden="true" />
                    </div>
                    <strong>Announcements</strong>
                    <p>{announcements?.total ?? 0} published updates</p>
                    <span>
                        View announcements <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
                <Link
                    href="/student/events"
                    className="workspace-quick-card student-events-card"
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
            <Panel
                title="My fines & violations"
                className="student-dashboard-fines"
                flush
                action={
                    <TextLink href="/student/fines">View all fines</TextLink>
                }
            >
                {finePreview.length ? (
                    <>
                        <p className="student-fines-description">
                            Your current records, with unpaid fines first.
                        </p>
                        <ul className="student-fines-preview">
                            {finePreview.map((fine) => (
                                <li key={fine.id}>
                                    <div className="student-fine-violation">
                                        <strong>{fine.violation}</strong>
                                        <small>
                                            Fine #{fine.id} · Issued{" "}
                                            {date(fine.issued_on)}
                                        </small>
                                    </div>
                                    <div className="student-fine-amount">
                                        <strong>{peso(fine.amount)}</strong>
                                        <StatusBadge status={fine.status} />
                                    </div>
                                </li>
                            ))}
                        </ul>
                        {finePreview.length === 5 && (
                            <p className="student-fines-description student-fines-more">
                                View all fines for your complete record.
                            </p>
                        )}
                    </>
                ) : (
                    <p className="student-fines-empty">
                        No current fines on your account.
                    </p>
                )}
            </Panel>
            <div className="workspace-section-heading">
                <div>
                    <h2>From the college</h2>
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
