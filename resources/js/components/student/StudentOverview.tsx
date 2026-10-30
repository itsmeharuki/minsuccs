import { Link, usePage } from "@inertiajs/react";
import { ArrowRight } from "lucide-react";
import { ContentCards, Panel, TextLink, peso } from "@/components/shared";
import type { ContentList, Shared, StudentFineSummary } from "@/types";

export default function StudentOverview({
    announcements,
    events,
    fineSummary,
}: {
    announcements?: ContentList;
    events?: ContentList;
    fineSummary?: StudentFineSummary;
}) {
    const { auth } = usePage<Shared>().props;
    return (
        <>
            <section className="workspace-welcome">
                <div>
                    <p className="workspace-eyebrow">
                        Welcome to your student portal
                    </p>
                    <h1>Hello, {auth.user?.name.split(" ")[0]}.</h1>
                    <p>
                        Your academic records, student fines and college
                        updates, all in one place.
                    </p>
                </div>
                <div className="student-welcome-aside">
                    <span>Your account</span>
                    <p>
                        Student
                        <br />
                        profile
                    </p>
                    <Link href="/student/profile">
                        View my profile <ArrowRight aria-hidden="true" />
                    </Link>
                </div>
            </section>
            <div className="workspace-quick-grid">
                <Link
                    href="/student/grades"
                    className="workspace-quick-card workspace-quick-primary"
                    aria-label="View my grades"
                    prefetch
                >
                    <small>Academic records</small>
                    <strong>My grades</strong>
                    <p>Review the grades released to your account.</p>
                    <span>
                        View my grades <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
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
                        Stay updated <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
            </div>
            <div className="workspace-section-heading">
                <div>
                    <h2>From the college</h2>
                    <p>Keep up with announcements and upcoming events.</p>
                </div>
            </div>
            <div className="workspace-update-grid">
                <Panel
                    className="student-updates-panel"
                    title="Latest announcements"
                    action={
                        <TextLink href="/student/announcements">
                            View all
                        </TextLink>
                    }
                >
                    {announcements && (
                        <ContentCards
                            records={announcements}
                            prefix="/student"
                            compact
                        />
                    )}
                </Panel>
                <Panel
                    className="student-updates-panel"
                    title="Upcoming events"
                    action={
                        <TextLink href="/student/events">View all</TextLink>
                    }
                >
                    {events && (
                        <ContentCards
                            records={events}
                            prefix="/student"
                            compact
                        />
                    )}
                </Panel>
            </div>
        </>
    );
}
