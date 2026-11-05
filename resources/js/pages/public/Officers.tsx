import { Head, usePage } from "@inertiajs/react";
import PublicLayout from "@/layouts/PublicLayout";
import ItsOfficers from "@/components/home/ItsOfficers";
import type { Shared } from "@/types";

export default function Officers() {
    const { officers } = usePage<Shared>().props.site;
    return (
        <PublicLayout>
            <Head title={officers.heading} />
            <ItsOfficers />
        </PublicLayout>
    );
}
