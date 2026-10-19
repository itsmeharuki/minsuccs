import { Head, Link } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import PublicLayout from "../../layouts/PublicLayout";
import { Article, labels } from "../../components/shared";
import type { Content } from "../../types";
export default function Detail({ record }: { record: Content }) {
    return (
        <PublicLayout>
            <Head title={record.title} />
            <section className="section">
                <div className="container">
                    <Link className="back-link" href={`/${record.kind}`}>
                        <ArrowLeft size={16} />
                        Back to {labels[record.kind].toLowerCase()}
                    </Link>
                    <Article record={record} />
                </div>
            </section>
        </PublicLayout>
    );
}
