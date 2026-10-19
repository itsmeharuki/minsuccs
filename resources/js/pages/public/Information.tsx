import { Head, Link } from "@inertiajs/react";
import PublicLayout from "../../layouts/PublicLayout";
import { Article } from "../../components/shared";
import type { Content } from "../../types";
const info: Record<string, { title: string; eyebrow: string; text: string }> = {
    about: {
        title: "About CCS",
        eyebrow: "ABOUT THE COLLEGE",
        text: "College of Computer Studies, Mindoro State University.",
    },
    contact: {
        title: "Contact CCS",
        eyebrow: "CONTACT CCS",
        text: "Find approved college contact information here as it becomes available.",
    },
    privacy: {
        title: "Privacy notice",
        eyebrow: "PRIVACY NOTICE",
        text: "This development preview uses session cookies to support account sign-in. Student grades and account information require authorized access. Institutional privacy contacts, retention rules, and the approved privacy notice will be added before launch.",
    },
    accessibility: {
        title: "Accessibility",
        eyebrow: "ACCESSIBILITY",
        text: "This website is being built with keyboard navigation, visible focus indicators, labeled forms, readable contrast, and responsive layouts. Formal accessibility review and institution-approved support contact information are pending.",
    },
};
export default function Information({
    slug,
    record,
}: {
    slug: string;
    record: Content | null;
}) {
    const item = info[slug];
    return (
        <PublicLayout>
            <Head title={slug === "about" ? "About CCS" : item.eyebrow} />
            {record ? (
                <section className="section">
                    <div className="container">
                        <Article record={record} />
                    </div>
                </section>
            ) : (
                <>
                    <section className="page-heading">
                        <div className="container">
                            <span className="eyebrow">{item.eyebrow}</span>
                            <h1>{item.title}</h1>
                            <p>{item.text}</p>
                        </div>
                    </section>
                    <section className="section">
                        <div className="container info-grid">
                            <div className="information-card">
                                <h2>
                                    {slug === "about"
                                        ? "College information"
                                        : "Information coming soon"}
                                </h2>
                                <p>
                                    {slug === "about"
                                        ? "College history, vision, mission, and values will be published here after verification by CCS."
                                        : "Verified department details will be published here once approved."}
                                </p>
                                <span className="status-pill">
                                    Development preview
                                </span>
                            </div>
                            <div className="information-card green-card">
                                <span className="eyebrow">LINKS</span>
                                <h2>College links</h2>
                                <Link href="/programs">Academic programs</Link>
                                <Link href="/announcements">
                                    College announcements
                                </Link>
                                <Link href="/login">Student portal</Link>
                            </div>
                        </div>
                    </section>
                </>
            )}
        </PublicLayout>
    );
}
