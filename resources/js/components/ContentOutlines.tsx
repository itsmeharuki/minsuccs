import { Image, UserRound, CalendarDays, Megaphone } from "lucide-react";

export const facultyLayout = [
    { label: "Dean", position: "Dean", count: 1 },
    { label: "Program Chair", position: "Program Chair", count: 1 },
    { label: "Instructors", position: "Instructor", count: 9 },
];

export function ImageOutline({
    label = "Image placement",
    portrait = false,
}: {
    label?: string;
    portrait?: boolean;
}) {
    const Icon = portrait ? UserRound : Image;
    return (
        <div
            className={`content-image-outline ${portrait ? "content-portrait-outline" : ""}`}
        >
            <Icon aria-hidden="true" />
            <span>{label}</span>
        </div>
    );
}

export function FacultySlot({
    rank,
    index = 0,
}: {
    rank: number;
    index?: number;
}) {
    const position = facultyLayout[rank].position;
    return (
        <li className="faculty-outline-slot">
            <div className="faculty-person content-outline-person">
                <div className="faculty-portrait">
                    <ImageOutline label="Photo placement" portrait />
                </div>
                <div className="faculty-person-copy">
                    <p className="faculty-position">{position}</p>
                    <h3>Name placement{index > 0 ? ` ${index + 1}` : ""}</h3>
                    <p className="faculty-summary">
                        Position and profile description
                    </p>
                    <span className="outline-slot-label">
                        Unfilled layout position
                    </span>
                </div>
            </div>
        </li>
    );
}

export function FacultyTierHeading({ rank }: { rank: number }) {
    return (
        <div className="faculty-tier-heading">
            <span aria-hidden="true">{String(rank + 1).padStart(2, "0")}</span>
            <h2>{facultyLayout[rank].label}</h2>
        </div>
    );
}

function OutlineNotice({ children }: { children: React.ReactNode }) {
    return (
        <p className="content-outline-notice">
            <span>Layout outline</span>
            {children}
        </p>
    );
}

export function ContentOutlines({ kind }: { kind: string }) {
    if (kind === "faculty")
        return (
            <section
                className="content-outlines"
                aria-label="Faculty layout outline"
            >
                <OutlineNotice>
                    No faculty profiles published yet. These outlines show the
                    photo, name and description positions.
                </OutlineNotice>
                <div className="faculty-tree">
                    {[0, 1, 2].map((rank) => (
                        <section
                            className="faculty-tier-group"
                            data-tier={rank}
                            key={rank}
                        >
                            <FacultyTierHeading rank={rank} />
                            <ul
                                className="faculty-tier"
                                data-tier={rank}
                                key={rank}
                            >
                                {Array.from(
                                    {
                                        length: facultyLayout[rank].count,
                                    },
                                    (_, index) => (
                                        <FacultySlot
                                            key={index}
                                            rank={rank}
                                            index={index}
                                        />
                                    ),
                                )}
                            </ul>
                        </section>
                    ))}
                </div>
            </section>
        );
    if (kind === "news")
        return (
            <section
                className="content-outlines"
                aria-label="News layout outline"
            >
                <OutlineNotice>
                    No news yet. Published stories will replace these outlines.
                </OutlineNotice>
                <div className="newsroom">
                    {[0, 1, 2].map((index) => (
                        <article
                            key={index}
                            className={`news-story ${index === 0 ? "news-lead" : "news-outline-row"}`}
                        >
                            <div className="news-story-link">
                                <div className="news-story-image">
                                    <ImageOutline
                                        label={
                                            index === 0
                                                ? "Lead story image"
                                                : "Story image"
                                        }
                                    />
                                </div>
                                <div className="news-story-copy">
                                    <p className="outline-slot-label">
                                        {index === 0
                                            ? "Lead story placement"
                                            : "News story placement"}
                                    </p>
                                    <h2>News headline placement</h2>
                                    <p>
                                        Publication date and story summary
                                        appear here.
                                    </p>
                                    <span
                                        className="outline-text-line"
                                        aria-hidden="true"
                                    />
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </section>
        );
    if (kind === "research-extension")
        return (
            <section
                className="content-outlines"
                aria-label="Research and extension layout outline"
            >
                <OutlineNotice>
                    No activities published yet. This is the activity report
                    layout.
                </OutlineNotice>
                <ul className="research-activities">
                    <li>
                        <div className="research-activity-card">
                            <div className="research-activity-photo">
                                <ImageOutline label="Activity cover photo" />
                            </div>
                            <div className="research-activity-copy">
                                <p className="research-activity-type">
                                    Research / Extension category
                                </p>
                                <h2>Activity title placement</h2>
                                <p className="research-activity-summary">
                                    Activity summary, date and venue will appear
                                    here when published.
                                </p>
                                <span
                                    className="outline-text-line"
                                    aria-hidden="true"
                                />
                            </div>
                        </div>
                    </li>
                </ul>
            </section>
        );
    const names: Record<string, string> = {
        programs: "Program",
        gallery: "Album",
        announcements: "Announcement",
        events: "Event",
    };
    const name = names[kind] ?? "Content";
    return (
        <section
            className="content-outlines"
            aria-label={`${name} layout outline`}
        >
            <OutlineNotice>
                {kind === "events"
                    ? "No upcoming events."
                    : kind === "announcements"
                      ? "No announcements yet."
                      : `No ${kind} published yet.`}{" "}
                These are layout positions, ready for published content.
            </OutlineNotice>
            <div
                className={`content-outline-grid ${kind === "programs" ? "program-collection" : ""}`}
            >
                {[0, 1, 2].map((index) => (
                    <article
                        className={`content-outline-item ${kind === "programs" ? "program-item" : ""}`}
                        key={index}
                    >
                        {kind === "events" ? (
                            <CalendarDays
                                className="outline-content-icon"
                                aria-hidden="true"
                            />
                        ) : kind === "announcements" ? (
                            <Megaphone
                                className="outline-content-icon"
                                aria-hidden="true"
                            />
                        ) : (
                            <div className="program-media">
                                <ImageOutline
                                    label={`${name} image placement`}
                                />
                                {kind === "programs" && (
                                    <span
                                        className="program-number"
                                        aria-hidden="true"
                                    >
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                )}
                            </div>
                        )}
                        <div className="content-outline-copy">
                            <p className="outline-slot-label">
                                {name} placement {index + 1}
                            </p>
                            <h3>{name} title</h3>
                            <p>
                                {kind === "programs"
                                    ? "Program description and details"
                                    : kind === "events"
                                      ? "Event date, venue and description"
                                      : kind === "gallery"
                                        ? "Album description and photo captions"
                                        : "Publication date and announcement details"}
                            </p>
                            <span
                                className="outline-text-line"
                                aria-hidden="true"
                            />
                        </div>
                    </article>
                ))}
            </div>
        </section>
    );
}
