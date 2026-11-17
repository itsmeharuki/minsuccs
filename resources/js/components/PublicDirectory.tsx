import { Link } from "@inertiajs/react";
import { ArrowUpRight } from "lucide-react";
import { date } from "@/components/shared";
import type { Content, ContentList } from "@/types";
import {
    FacultySlot,
    FacultyTierHeading,
    ImageOutline,
    facultyLayout,
} from "@/components/ContentOutlines";

// Presentation tiers use published position labels; CMS ordering is retained within each tier.
function facultyTier(position: string | null) {
    const label = (position ?? "").toLowerCase();
    if (/\bdean\b/.test(label) && !/associate|assistant|vice/.test(label))
        return 0;
    if (
        /associate dean|assistant dean|vice dean|chair|head|director|coordinator/.test(
            label,
        )
    )
        return 1;
    return 2;
}

export function FacultyDirectory({
    records,
    showOutline = true,
}: {
    records: ContentList;
    showOutline?: boolean;
}) {
    const tiers = [0, 1, 2]
        .map((rank) => ({
            rank,
            items: records.items.filter(
                (person) => facultyTier(person.position) === rank,
            ),
        }))
        .filter((tier) => tier.items.length || showOutline);
    return (
        <div className="faculty-tree" aria-label="Faculty and staff hierarchy">
            {tiers.map(({ rank, items }) => (
                <section
                    className="faculty-tier-group"
                    data-tier={rank}
                    key={rank}
                >
                    <FacultyTierHeading rank={rank} />
                    <ul className="faculty-tier" data-tier={rank} key={rank}>
                        {items.map((person) => (
                            <li key={person.slug}>
                                <Link
                                    href={`/faculty/${person.slug}`}
                                    prefetch
                                    className="faculty-person"
                                >
                                    <div className="faculty-portrait">
                                        {person.image ? (
                                            <img
                                                src={person.image.url}
                                                alt={person.image.alt}
                                                width={
                                                    person.image.width ?? 480
                                                }
                                                height={
                                                    person.image.height ?? 560
                                                }
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <ImageOutline
                                                label="Photo not yet provided"
                                                portrait
                                            />
                                        )}
                                    </div>
                                    <div className="faculty-person-copy">
                                        {person.position && (
                                            <p className="faculty-position">
                                                {person.position}
                                            </p>
                                        )}
                                        <h3>{person.title}</h3>
                                        {person.summary ? (
                                            <p className="faculty-summary">
                                                {person.summary}
                                            </p>
                                        ) : (
                                            <p className="faculty-summary outline-missing-copy">
                                                Profile description not yet
                                                provided
                                            </p>
                                        )}
                                        <span className="faculty-profile-link">
                                            View profile{" "}
                                            <ArrowUpRight
                                                aria-hidden="true"
                                                size={15}
                                            />
                                        </span>
                                    </div>
                                </Link>
                            </li>
                        ))}
                        {showOutline &&
                            Array.from(
                                {
                                    length: Math.max(
                                        0,
                                        facultyLayout[rank].count -
                                            items.length,
                                    ),
                                },
                                (_, index) => (
                                    <FacultySlot
                                        key={`outline-${index}`}
                                        rank={rank}
                                        index={items.length + index}
                                    />
                                ),
                            )}
                    </ul>
                </section>
            ))}
        </div>
    );
}

export function ProgramCollection({ records }: { records: ContentList }) {
    return (
        <div className="program-collection">
            {records.items.map((record, index) => (
                <article className="program-item" key={record.slug}>
                    <Link
                        href={`/programs/${record.slug}`}
                        prefetch
                        className="program-link"
                    >
                        <div className="program-media">
                            {record.image ? (
                                <img
                                    src={record.image.url}
                                    alt={record.image.alt}
                                    width={record.image.width ?? 960}
                                    height={record.image.height ?? 640}
                                    loading="lazy"
                                    decoding="async"
                                />
                            ) : (
                                <ImageOutline label="Program image placement" />
                            )}
                            <span className="program-number" aria-hidden="true">
                                {String(index + 1).padStart(2, "0")}
                            </span>
                        </div>
                        <div className="program-copy">
                            <span className="public-eyebrow">
                                Academic program
                            </span>
                            <h2>{record.title}</h2>
                            <p>{record.summary}</p>
                            <span className="program-explore">
                                Explore program{" "}
                                <ArrowUpRight aria-hidden="true" size={19} />
                            </span>
                        </div>
                    </Link>
                </article>
            ))}
        </div>
    );
}

function NewsStory({
    record,
    lead = false,
}: {
    record: Content;
    lead?: boolean;
}) {
    return (
        <article className={lead ? "news-story news-lead" : "news-story"}>
            <Link
                href={`/news/${record.slug}`}
                prefetch
                className="news-story-link"
            >
                {record.image ? (
                    <div className="news-story-image">
                        <img
                            src={record.image.url}
                            alt={record.image.alt}
                            width={record.image.width ?? 1200}
                            height={record.image.height ?? 800}
                            loading="lazy"
                            decoding="async"
                        />
                    </div>
                ) : (
                    <div className="news-story-image">
                        <ImageOutline label="Story image not yet provided" />
                    </div>
                )}
                <div className="news-story-copy">
                    <div className="news-story-meta">
                        <span>College news</span>
                        {record.publishedAt && (
                            <time dateTime={record.publishedAt}>
                                {date(record.publishedAt)}
                            </time>
                        )}
                    </div>
                    <h2>{record.title}</h2>
                    <p>{record.summary}</p>
                    <span className="news-read">
                        Read story <ArrowUpRight size={17} aria-hidden="true" />
                    </span>
                </div>
            </Link>
        </article>
    );
}

export function Newsroom({ records }: { records: ContentList }) {
    const [lead, ...rest] = records.items;
    return (
        <div className="newsroom">
            {lead && <NewsStory record={lead} lead />}
            {!!rest.length && (
                <div className="news-stream">
                    <p className="public-eyebrow">More from the college</p>
                    {rest.map((record) => (
                        <NewsStory key={record.slug} record={record} />
                    ))}
                </div>
            )}
        </div>
    );
}
