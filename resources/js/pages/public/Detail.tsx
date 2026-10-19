import { Head, Link } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { Article, labels } from "@/components/shared";
import type { Content } from "@/types";
export default function Detail({ record }: { record: Content }) {
    return (
        <PublicLayout>
            <Head title={record.title} />
            <section className="container-page py-10 sm:py-14">
                <Link
                    className="mb-8 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-ccs-green"
                    href={`/${record.kind}`}
                    prefetch
                >
                    <ArrowLeft className="size-4" />
                    Back to {labels[record.kind].toLowerCase()}
                </Link>
                <Article record={record} />
            </section>
        </PublicLayout>
    );
}
