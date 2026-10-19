import { Head } from "@inertiajs/react";
import PublicLayout from "../../layouts/PublicLayout";
import {
    labels,
    ContentCards,
    ContentPager,
    SearchBox,
} from "../../components/shared";
import type { ContentList } from "../../types";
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
            <section className="page-heading">
                <div className="container">
                    <span className="eyebrow">COLLEGE INFORMATION</span>
                    <h1>{labels[kind]}</h1>
                    <p>{intro[kind]}</p>
                </div>
            </section>
            <section className="section">
                <div className="container">
                    <SearchBox action={`/${kind}`} initial={search} />
                    <div className="list-meta">
                        {search
                            ? `Results for “${search}”`
                            : "Published updates"}
                        <span>
                            {records.total}{" "}
                            {records.total === 1 ? "item" : "items"}
                        </span>
                    </div>
                    <ContentCards records={records} />
                    <ContentPager
                        records={records}
                        base={`/${kind}`}
                        search={search}
                    />
                </div>
            </section>
        </PublicLayout>
    );
}
