import { Head } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";
import {
    labels,
    ContentCards,
    ContentPager,
    PageHeader,
    SearchBox,
} from "@/components/shared";
import type { ContentList } from "@/types";
const intro: Record<string, string> = {
    programs: "Approved academic program information.",
    faculty: "Approved faculty and staff information.",
    announcements:
        "College notices and the latest information for our community.",
    news: "Published college news and updates.",
    events: "College events and schedules.",
    gallery: "Published campus photos and albums.",
};
export default function Listing({
    kind,
    records,
    search,
}: {
    kind: string;
    records: ContentList;
    search: string;
}) {
    return (
        <PublicLayout>
            <Head title={labels[kind]} />
            <section className="border-b bg-ccs-soft">
                <div className="container-page py-12 sm:py-16">
                    <PageHeader title={labels[kind]} text={intro[kind]} />
                </div>
            </section>
            <section className="container-page py-10 sm:py-12">
                <SearchBox action={`/${kind}`} initial={search} />
                <p className="mt-6 mb-2 flex justify-between text-sm text-muted-foreground">
                    <span>
                        {search
                            ? `Results for “${search}”`
                            : "Published updates"}
                    </span>
                    <span>
                        {records.total} {records.total === 1 ? "item" : "items"}
                    </span>
                </p>
                <ContentCards records={records} />
                <ContentPager
                    records={records}
                    base={`/${kind}`}
                    search={search}
                />
            </section>
        </PublicLayout>
    );
}
