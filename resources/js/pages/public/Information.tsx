import { Head, Link } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";
import { Article, PageHeader } from "@/components/shared";
import { Badge } from "@/components/ui/badge";
import type { Content } from "@/types";
const info: Record<string, { title: string; text: string }> = {
    about: {
        title: "About CCS",
        text: "Mindoro State University – Main Campus, College of Computer Studies.",
    },
    contact: {
        title: "Contact CCS",
        text: "Find approved college contact information here as it becomes available.",
    },
    privacy: {
        title: "Privacy notice",
        text: "This development preview uses session cookies to support account sign-in. Student grades and account information require authorized access. Institutional privacy contacts, retention rules, and the approved privacy notice will be added before launch.",
    },
    accessibility: {
        title: "Accessibility",
        text: "This website is being built with keyboard navigation, visible focus indicators, labeled forms, readable contrast, and responsive layouts. Formal accessibility review and institution-approved support contact information are pending.",
    },
};
const links = [
    ["Academic programs", "/programs"],
    ["College announcements", "/announcements"],
    ["Student portal", "/login"],
];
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
            <Head title={record?.title || item.title} />
            {record ? (
                <section className="container-page py-10 sm:py-14">
                    <Article record={record} />
                </section>
            ) : (
                <>
                    <section className="border-b bg-ccs-soft">
                        <div className="container-page py-12 sm:py-16">
                            <PageHeader title={item.title} text={item.text} />
                        </div>
                    </section>
                    <section className="container-page grid gap-10 py-10 sm:py-14 md:grid-cols-[2fr_1fr]">
                        <div className="max-w-2xl">
                            <Badge variant="outline" className="mb-3">
                                Development preview
                            </Badge>
                            <h2 className="text-2xl font-semibold">
                                {slug === "about"
                                    ? "College information"
                                    : "Information coming soon"}
                            </h2>
                            <p className="mt-2 text-muted-foreground">
                                {slug === "about"
                                    ? "College history, vision, mission, and values will be published here after verification by CCS."
                                    : "Verified department details will be published here once approved."}
                            </p>
                        </div>
                        <nav
                            aria-label="College links"
                            className="h-fit rounded-xl border-l-4 border-ccs-green bg-ccs-soft p-5"
                        >
                            <h2 className="text-base font-semibold">
                                College links
                            </h2>
                            <ul className="mt-3 grid gap-2 text-sm">
                                {links.map(([label, href]) => (
                                    <li key={href}>
                                        <Link
                                            href={href}
                                            prefetch
                                            className="font-medium text-ccs-green hover:underline"
                                        >
                                            {label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </nav>
                    </section>
                </>
            )}
        </PublicLayout>
    );
}
