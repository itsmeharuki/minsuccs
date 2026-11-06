import { usePage } from "@inertiajs/react";
import { UserRound } from "lucide-react";
import type { Shared } from "@/types";

export default function ItsOfficers() {
    const { officers } = usePage<Shared>().props.site;
    if (!officers?.enabled) return null;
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
                <ul className="its-officers-grid">
                    {officers.items.map((officer, index) => (
                        <li
                            key={`${officer.name}-${index}`}
                            className="its-officer-card"
                        >
                            <div className="its-officer-portrait">
                                {officer.photo ? (
                                    <img
                                        src={officer.photo.url}
                                        alt={officer.photo.alt}
                                        width={officer.photo.width ?? 480}
                                        height={officer.photo.height ?? 560}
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
                                <p className="its-officer-class">
                                    {[officer.year, officer.section]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
