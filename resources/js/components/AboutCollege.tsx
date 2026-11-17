import { usePage } from "@inertiajs/react";
import type { Content, Shared } from "@/types";

// Keep the complete CMS text, including unknown headings, as editable plain content.
function bodySections(body: string) {
    const sections: { title: string; lines: string[] }[] = [];
    for (const line of body.split(/\r?\n/)) {
        if (
            /^(program objectives|program goal|college mission|college vision|mission|vision)\s*:?$/i.test(
                line.trim(),
            )
        ) {
            sections.push({ title: line.trim(), lines: [] });
        } else {
            if (!sections.length) sections.push({ title: "", lines: [] });
            sections[sections.length - 1].lines.push(line);
        }
    }
    return sections.filter(
        (section) => section.title || section.lines.join("").trim(),
    );
}

export default function AboutCollege({ record }: { record: Content }) {
    const { site } = usePage<Shared>().props;
    const sections = bodySections(record.body);
    return (
        <article className="about-college">
            <header className="about-intro">
                <p className="public-eyebrow">{site.branding.collegeName}</p>
                <h1>{record.title}</h1>
                {record.summary && (
                    <p className="about-summary">{record.summary}</p>
                )}
                {record.image && (
                    <figure>
                        <img
                            src={record.image.url}
                            alt={record.image.alt}
                            width={record.image.width ?? 1200}
                            height={record.image.height ?? 800}
                        />
                        {record.image.caption && (
                            <figcaption>{record.image.caption}</figcaption>
                        )}
                    </figure>
                )}
            </header>
            <div className="about-sections">
                {sections.map((section, index) => (
                    <section
                        className={`about-section${/^program objectives\s*:?$/i.test(section.title) ? " about-objectives" : ""}`}
                        key={index}
                    >
                        <span
                            className="about-section-number"
                            aria-hidden="true"
                        >
                            {String(index + 1).padStart(2, "0")}
                        </span>
                        <div>
                            {section.title && <h2>{section.title}</h2>}
                            <div className="prose-plain">
                                {section.lines.join("\n").trim()}
                            </div>
                        </div>
                    </section>
                ))}
            </div>
            {!!record.images?.length && (
                <div className="about-gallery">
                    {record.images.map((image) => (
                        <figure key={image.url}>
                            <img
                                src={image.url}
                                alt={image.alt}
                                loading="lazy"
                                width={image.width ?? 1200}
                                height={image.height ?? 800}
                            />
                            {image.caption && (
                                <figcaption>{image.caption}</figcaption>
                            )}
                        </figure>
                    ))}
                </div>
            )}
        </article>
    );
}
