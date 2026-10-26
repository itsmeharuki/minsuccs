import { Head } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";
import {
    labels,
    ContentCards,
    ContentPager,
    PageHeader,
    SearchBox,
} from "@/components/shared";
import type { Content, ContentList } from "@/types";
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
    introPage,
}: {
    kind: string;
    records: ContentList;
    search: string;
    introPage: Content | null;
}) {
    return (
        <PublicLayout>
            <Head title={introPage?.title || labels[kind]} />
            <section className="border-b bg-ccs-soft">
                <div className="container-page py-12 sm:py-16">
                    <PageHeader
                        title={introPage?.title || labels[kind]}
                        text={introPage?.summary || intro[kind]}
                    />
                </div>
            </section>
            <section className="container-page py-10 sm:py-12">
                {introPage && (
                    <div className="prose-plain mb-8 max-w-3xl">
                        {introPage.body}
                    </div>
                )}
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
