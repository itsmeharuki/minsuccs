import { Link, usePage } from "@inertiajs/react";
import {
    ArrowRight,
    GraduationCap,
    ReceiptText,
    Megaphone,
} from "lucide-react";
import { ContentCards, Panel, TextLink } from "@/components/shared";
import type { ContentList, Shared, StudentFineSummary } from "@/types";

export default function StudentOverview({
    announcements,
    events,
    profile,
}: {
    announcements?: ContentList;
    events?: ContentList;
    fineSummary?: StudentFineSummary;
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
                    href="/student/grades"
                    className="workspace-quick-card workspace-quick-primary"
                    aria-label="View my grades"
                    prefetch={["hover", "click"]}
                    cacheFor="10s"
                >
                    <div className="student-card-top">
                        <GraduationCap aria-hidden="true" />
                    </div>
                    <strong>My grades</strong>
                    <p>Under construction</p>
                    <span>
                        View my grades <ArrowRight aria-hidden="true" />
                    </span>
                </Link>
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
                    <p>Under construction</p>
                    <span>
                        View my fines <ArrowRight aria-hidden="true" />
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
            </div>
            <div className="workspace-section-heading">
                <div>
                    <h2>From the college</h2>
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
