import { Head, Link } from "@inertiajs/react";
import PublicLayout from "../../layouts/PublicLayout";
import { ArrowLink, ContentCards } from "../../components/shared";
import type { ContentList } from "../../types";

type Props = {
    announcements: ContentList;
    news: ContentList;
    events: ContentList;
    programs: ContentList;
};
const quick = [
    {
        name: "Programs",
        text: "Academic program information",
        href: "/programs",
    },
    {
        name: "Announcements",
        text: "College notices and updates",
        href: "/announcements",
    },
    { name: "College events", text: "Dates and schedules", href: "/events" },
    { name: "Student portal", text: "Sign in to your account", href: "/login" },
];
export default function Home({ announcements, news, events, programs }: Props) {
    return (
        <PublicLayout>
            <Head title="College of Computer Studies" />
            <section className="hero">
                <div className="container hero-inner">
                    <img
                        className="hero-department-logo"
                        src="/assets/images/ccslogo.png"
                        alt="MinSU Information Technology department logo"
                        width="1080"
                        height="1080"
                    />
                    <div className="hero-content">
                        <span className="hero-eyebrow">
                            MINDORO STATE UNIVERSITY
                        </span>
                        <h1>
                            College of
                            <br />
                            <em>Computer Studies</em>
                        </h1>
                        <p>
                            College announcements, program information, events,
                            and student portal access.
                        </p>
                        <div className="hero-actions">
                            <Link className="btn btn-yellow" href="/programs">
                                View programs
                            </Link>
                            <Link className="hero-secondary" href="/about">
                                About CCS
                            </Link>
                        </div>
                    </div>
                    <div className="hero-bottom">
                        <span>COLLEGE WEBSITE</span>
                        <span>College of Computer Studies</span>
                    </div>
                </div>
            </section>
            <section className="quick-section">
                <div className="container quick-grid">
                    {quick.map(({ name, text, href }) => (
                        <Link href={href} className="quick-link" key={name}>
                            <span>
                                <strong>{name}</strong>
                                <small>{text}</small>
                            </span>
                        </Link>
                    ))}
                </div>
            </section>
            <section className="section about-section">
                <div className="container about-grid">
                    <div className="about-intro">
                        <span className="eyebrow">THE COLLEGE</span>
                        <h2>About CCS</h2>
                    </div>
                    <div className="about-copy">
                        <p>
                            The College of Computer Studies is part of Mindoro
                            State University. This site provides college updates
                            and access to the student portal.
                        </p>
                        <p className="muted">
                            College history, mission, and program details will
                            be published after verification by CCS.
                        </p>
                        <ArrowLink href="/about">Read about CCS</ArrowLink>
                    </div>
                </div>
            </section>
            <section className="section updates-section">
                <div className="container">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">COLLEGE UPDATES</span>
                            <h2>Announcements &amp; events</h2>
                        </div>
                        <ArrowLink href="/announcements">
                            All announcements
                        </ArrowLink>
                    </div>
                    <div className="bulletin-grid">
                        <div className="bulletin-main">
                            <div className="subsection-heading">
                                <h3>Latest announcements</h3>
                            </div>
                            <ContentCards records={announcements} compact />
                        </div>
                        <aside className="events-panel">
                            <div className="subsection-heading">
                                <h3>Upcoming events</h3>
                            </div>
                            <ContentCards records={events} compact />
                            <ArrowLink href="/events">
                                View all events
                            </ArrowLink>
                        </aside>
                    </div>
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">ACADEMICS</span>
                            <h2>Academic programs</h2>
                        </div>
                        <ArrowLink href="/programs">View programs</ArrowLink>
                    </div>
                    {programs.items.length ? (
                        <ContentCards records={programs} />
                    ) : (
                        <div className="program-banner">
                            <div>
                                <h3>Program information</h3>
                                <p>
                                    Approved program details will be published
                                    here.
                                </p>
                                <ArrowLink href="/programs">
                                    View academic programs
                                </ArrowLink>
                            </div>
                        </div>
                    )}
                </div>
            </section>
            <section className="section news-section">
                <div className="container">
                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">COLLEGE UPDATES</span>
                            <h2>News</h2>
                        </div>
                        <ArrowLink href="/news">All news</ArrowLink>
                    </div>
                    <ContentCards records={news} />
                </div>
            </section>
            <section className="portal-banner">
                <div className="container portal-banner-inner">
                    <div>
                        <span className="eyebrow">ACCOUNT ACCESS</span>
                        <h2>Student portal</h2>
                        <p>
                            Access college announcements, events, and your
                            released grades.
                        </p>
                    </div>
                    <Link className="btn btn-yellow" href="/login">
                        Open student portal
                    </Link>
                </div>
            </section>
        </PublicLayout>
    );
}
