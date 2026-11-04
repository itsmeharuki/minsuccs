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
            <section className="public-page-heading border-b bg-ccs-soft">
                <div className="container-page py-12 sm:py-16">
                    <PageHeader
                        title={introPage?.title || labels[kind]}
                        text={introPage?.summary}
                    />
                </div>
            </section>
            <section className="container-page py-10 sm:py-12">
                {introPage?.image && (
                    <img
                        src={introPage.image.url}
                        alt={introPage.image.alt}
                        width={introPage.image.width ?? 1200}
                        height={introPage.image.height ?? 800}
                        className="mb-6 max-h-80 w-full rounded-lg object-cover"
                    />
                )}
                {introPage && (
                    <div className="prose-plain mb-8 max-w-3xl">
                        {introPage.body}
                    </div>
                )}
                <SearchBox action={`/${kind}`} initial={search} />
                <p className="mt-6 mb-2 flex justify-between text-sm text-muted-foreground">
                    <span>
                        {search ? `Results for “${search}”` : labels[kind]}
                    </span>
                    <span>
                        {records.total} {records.total === 1 ? "item" : "items"}
                    </span>
                </p>
                <ContentCards
                    records={records}
                    emptyKind={kind}
                    emptyTitle={
                        search
                            ? "No matching results"
                            : kind === "announcements"
                              ? "No announcements yet"
                              : kind === "news"
                                ? "No news yet"
                                : kind === "events"
                                  ? "No upcoming events"
                                  : `No ${labels[kind]?.toLowerCase() ?? "items"} published`
                    }
                    emptyText={
                        search
                            ? "Try another keyword or clear your search to see all published items."
                            : "Check back for the latest information from the college."
                    }
                />
                <ContentPager
                    records={records}
                    base={`/${kind}`}
                    search={search}
                />
            </section>
        </PublicLayout>
    );
}
