import { usePage } from "@inertiajs/react";
import { UserRound } from "lucide-react";
import type { Shared } from "@/types";

function officerTier(position: string) {
    const title = position.trim().toLowerCase().replace(/[-_]/g, " ");
    if (title === "president") return 0;
    if (/^vice\s*president\b/.test(title)) return 1;
    if (title === "adviser" || title === "advisor") return 5;
    if (title.includes("representative")) return 4;
    if (title.includes("assistant")) return 3;
    return 2;
}

export default function ItsOfficers() {
    const { officers } = usePage<Shared>().props.site;
    if (!officers?.enabled) return null;
    const tiers = [0, 1, 2, 3, 4, 5]
        .map((rank) => ({
            rank,
            items: officers.items.filter(
                (officer) => officerTier(officer.position) === rank,
            ),
        }))
        .filter((tier) => tier.items.length);
    return (
        <section className="its-officers" aria-labelledby="its-officers-title">
            <div className="container-page">
                <div className="its-officers-heading">
                    <h1 id="its-officers-title">{officers.heading}</h1>
                    {officers.sample && (
                        <p>
                            Sample officers for preview. Names and portraits are
                            placeholders.
                        </p>
                    )}
                </div>
                {!officers.items.length && (
                    <p>
                        Officer information will be published here when
                        available.
                    </p>
                )}
                <div className="its-officers-tree">
                    {tiers.map(({ rank, items }) => (
                        <ul
                            className="its-officers-grid"
                            data-tier={rank}
                            key={rank}
                        >
                            {items.map((officer, index) => (
                                <li
                                    key={`${officer.name}-${index}`}
                                    className="its-officer-card"
                                >
                                    <div className="its-officer-portrait">
                                        {officer.photo ? (
                                            <img
                                                src={officer.photo.url}
                                                alt={officer.photo.alt}
                                                width={
                                                    officer.photo.width ?? 480
                                                }
                                                height={
                                                    officer.photo.height ?? 560
                                                }
                                                loading="lazy"
                                                decoding="async"
                                            />
                                        ) : (
                                            <UserRound aria-hidden="true" />
                                        )}
                                    </div>
                                    <div className="its-officer-details">
                                        <p className="its-officer-position">
                                            {officer.position}
                                        </p>
                                        <h3>{officer.name}</h3>
                                        {(officer.year || officer.section) && (
                                            <p className="its-officer-class">
                                                {[officer.year, officer.section]
                                                    .filter(Boolean)
                                                    .join(" · ")}
                                            </p>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>
            </div>
        </section>
    );
}
