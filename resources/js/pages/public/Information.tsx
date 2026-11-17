import { Head, usePage } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";
import { Article, Empty, PageHeader } from "@/components/shared";
import type { Content, Shared } from "@/types";
import AboutCollege from "@/components/AboutCollege";

export default function Information({
    slug,
    record,
}: {
    slug: string;
    record: Content | null;
}) {
    const { contact } = usePage<Shared>().props.site;
    const title = record?.title || slug.charAt(0).toUpperCase() + slug.slice(1);
    return (
        <PublicLayout>
            <Head title={title} />
            <section className="container-page py-10 sm:py-14">
                {record && slug === "about" ? (
                    <AboutCollege record={record} />
                ) : record ? (
                    <Article record={record} />
                ) : (
                    <>
                        <PageHeader title={title} />
                        <Empty title="No content published" text="" />
                    </>
                )}
                {slug === "contact" &&
                    (contact.address ||
                        contact.email ||
                        contact.phone ||
                        contact.mapUrl) && (
                        <address className="mt-8 grid max-w-3xl gap-4 rounded-xl border bg-ccs-soft p-6 not-italic">
                            {contact.address && (
                                <p className="whitespace-pre-line">
                                    {contact.address}
                                </p>
                            )}
                            {contact.email && (
                                <a
                                    className="text-ccs-green underline"
                                    href={`mailto:${contact.email}`}
                                >
                                    {contact.email}
                                </a>
                            )}
                            {contact.phone && (
                                <a
                                    className="text-ccs-green underline"
                                    href={`tel:${contact.phone.replace(/[^+0-9]/g, "")}`}
                                >
                                    {contact.phone}
                                </a>
                            )}
                            {contact.mapUrl && (
                                <a
                                    className="text-ccs-green underline"
                                    href={contact.mapUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    View map
                                </a>
                            )}
                        </address>
                    )}
            </section>
        </PublicLayout>
    );
}
