import { Head, Link, usePage } from "@inertiajs/react";
import type { Shared } from "@/types";
import type { ReactNode } from "react";
import { CcsLogo, SchoolSeal } from "@/components/brand";
import { ArrowLeft } from "lucide-react";

export default function RegistrationLayout({
    title,
    description,
    children,
    wide = false,
}: {
    title: string;
    description: string;
    children: ReactNode;
    wide?: boolean;
}) {
    const { branding } = usePage<Shared>().props.site;
    return (
        <>
            <Head title={title} />
            <div className="ccs-band" />
            <main
                className={`grid min-h-[calc(100dvh-4px)] ${wide ? "lg:grid-cols-[.85fr_1.15fr]" : "lg:grid-cols-[.8fr_1.2fr]"}`}
            >
                <section className="relative isolate hidden overflow-hidden bg-ccs-yellow-soft lg:flex lg:flex-col lg:justify-between lg:p-12">
                    <img
                        src={branding.campusImage?.url}
                        alt=""
                        className="absolute inset-0 -z-20 size-full object-cover"
                    />
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#fffbeb] via-[#fffbeb]/85 to-ccs-yellow/40" />
                    <Link
                        href="/"
                        className="w-fit rounded bg-white/80 px-4 py-2 text-sm font-medium text-ccs-green-deep"
                    >
                        College website
                    </Link>
                    <div>
                        <CcsLogo className="size-28" size={112} />
                        <h2 className="mt-6 text-4xl font-semibold tracking-tight">
                            {branding.collegeName}
                        </h2>
                        <p className="mt-4 text-muted-foreground">
                            Student sign up
                        </p>
                        <div className="mt-8 flex items-center gap-3 border-t border-ccs-green/20 pt-6">
                            <SchoolSeal className="size-10" size={40} />
                            <span className="text-sm">
                                {branding.universityName}
                            </span>
                        </div>
                    </div>
                </section>
                <section className="flex flex-col px-4 py-8 sm:px-10 lg:px-14">
                    <Link
                        href="/"
                        className="mb-4 inline-flex min-h-11 w-fit items-center gap-2 text-sm font-medium text-ccs-green-deep"
                    >
                        <ArrowLeft aria-hidden="true" className="size-4" />
                        Back to college website
                    </Link>
                    <Link
                        href="/"
                        className="mb-5 flex items-center gap-3 lg:hidden"
                    >
                        <CcsLogo className="size-12" size={48} />
                        <span className="text-sm font-semibold text-ccs-green-deep">
                            {branding.collegeName}
                        </span>
                    </Link>
                    <div
                        className={`mx-auto my-auto w-full py-5 ${wide ? "max-w-2xl" : "max-w-xl"}`}
                    >
                        <h1 className="text-3xl font-semibold">{title}</h1>
                        <p className="mt-3 text-muted-foreground">
                            {description}
                        </p>
                        {children}
                    </div>
                </section>
            </main>
        </>
    );
}
