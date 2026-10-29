import { Head, Link, usePage } from "@inertiajs/react";
import {
    CalendarDays,
    Megaphone,
    Newspaper,
    type LucideIcon,
} from "lucide-react";
import PublicLayout from "@/layouts/PublicLayout";
import { CcsLogo } from "@/components/brand";
import SiteLink from "@/components/SiteLink";
import { Button } from "@/components/ui/button";
import { ContentCards, TextLink } from "@/components/shared";
import CampusStats from "@/components/home/CampusStats";
import DeanMessage from "@/components/home/DeanMessage";
import { cn } from "@/lib/utils";
import type { Content, ContentList, Shared } from "@/types";

type Props = {
    announcements: ContentList;
    news: ContentList;
    events: ContentList;
    programs: ContentList;
    about: Content | null;
    sectionPages: Record<string, Content | null>;
};
function SectionHeading({
    title,
    link,
    icon: Icon,
}: {
    title: string;
    link?: [string, string];
    icon?: LucideIcon;
}) {
    return (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
            <h2 className="flex items-center gap-3 text-2xl font-semibold sm:text-3xl">
                {Icon && (
                    <Icon
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="size-5 shrink-0 text-ccs-green"
                    />
                )}
                {title}
            </h2>
            {link && <TextLink href={link[1]}>{link[0]}</TextLink>}
        </div>
    );
}

export default function Home({
    announcements,
    news,
    events,
    programs,
    about,
    sectionPages,
}: Props) {
    const { branding, home } = usePage<Shared>().props.site;
    const quick = home.quickLinks;
    return (
        <PublicLayout>
            <Head title={home.title} />
            <section className="relative isolate overflow-hidden">
                {branding.campusImage && (
                    <img
                        src={branding.campusImage.url}
                        alt=""
                        width={branding.campusImage.width ?? 1920}
                        height={branding.campusImage.height ?? 888}
                        fetchPriority="high"
                        decoding="async"
                        data-campus-photo
                        className="absolute inset-0 -z-20 size-full object-cover object-[60%_center]"
                    />
                )}
                <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#fffbeb]/95 via-[#fffbeb]/88 to-ccs-yellow/45 md:bg-gradient-to-r md:from-[#fffbeb] md:via-[#fffbeb]/85 md:to-ccs-yellow/20" />
                <div className="container-page flex min-h-[min(78vh,40rem)] items-center py-16 sm:py-20">
                    <div className="hero-rise max-w-xl">
                        <CcsLogo className="size-20 sm:size-24" size={96} />
                        <p className="mt-6 text-sm font-semibold text-ccs-green">
                            {branding.universityName}
                        </p>
                        <h1 className="mt-2 text-[2.6rem] leading-[1.02] font-semibold tracking-[-0.035em] sm:text-6xl lg:text-7xl">
                            {home.title}
                        </h1>
                        <div>
                            <p className="mt-5 max-w-md text-lg text-foreground/80">
                                {home.description}
                            </p>
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Button asChild size="lg">
                                    <SiteLink href={home.primary.url}>
                                        {home.primary.label}
                                    </SiteLink>
                                </Button>
                                <Button
                                    asChild
                                    size="lg"
                                    variant="outline"
                                    className="bg-white/80"
                                >
                                    <SiteLink href={home.secondary.url}>
                                        {home.secondary.label}
                                    </SiteLink>
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
                <div className="ccs-band" />
            </section>

            <nav aria-label="Quick links" className="border-b">
                <ul className="container-page grid grid-cols-2 px-0 sm:px-6 lg:grid-cols-4 lg:px-8">
                    {quick.map(
                        ({ label: name, description: text, url: href }, i) => (
                            <li
                                key={name}
                                className={cn(
                                    i % 2 === 1 && "border-l",
                                    i === 2 && "lg:border-l",
                                    i > 1 && "border-t lg:border-t-0",
                                )}
                            >
                                <SiteLink
                                    href={href}
                                    className="group block h-full min-w-0 px-4 py-5 [overflow-wrap:anywhere] transition-colors hover:bg-ccs-soft sm:px-6"
                                >
                                    <strong className="block text-[0.95rem] font-semibold sm:text-base text-ccs-green-deep group-hover:underline group-hover:decoration-ccs-yellow group-hover:decoration-2 group-hover:underline-offset-4">
                                        {name}
                                    </strong>
                                    <span className="mt-0.5 block text-sm text-muted-foreground">
                                        {text}
                                    </span>
                                </SiteLink>
                            </li>
                        ),
                    )}
                </ul>
            </nav>

            {about && (
                <section className="container-page grid gap-6 py-16 md:grid-cols-[1fr_2fr] md:gap-12 sm:py-20">
                    <h2 className="text-2xl font-semibold sm:text-3xl">
                        {about.title}
                    </h2>
                    <div className="max-w-2xl space-y-4 text-lg">
                        <p>{about.summary}</p>
                        <TextLink href="/about">Read about CCS</TextLink>
                    </div>
                </section>
            )}

            <DeanMessage />

            <section className="border-y bg-ccs-soft py-16 sm:py-20">
                <div className="container-page">
                    <SectionHeading
                        title={home.updatesHeading}
                        link={["All announcements", "/announcements"]}
                    />
                    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
                        <div className="rounded-xl border bg-white p-5 sm:p-6">
                            <h3 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
                                <Megaphone
                                    aria-hidden="true"
                                    strokeWidth={1.5}
                                    className="size-4 text-ccs-green"
                                />
                                Latest announcements
                            </h3>
                            <ContentCards
                                records={announcements}
                                compact
                                emptyTitle="No announcements yet"
                                emptyText=""
                            />
                        </div>
                        <div className="rounded-xl border bg-white p-5 sm:p-6">
                            <h3 className="mb-4 flex items-center gap-2.5 text-lg font-semibold">
                                <CalendarDays
                                    aria-hidden="true"
                                    strokeWidth={1.5}
                                    className="size-4 text-ccs-green"
                                />
                                Upcoming events
                            </h3>
                            <ContentCards
                                records={events}
                                compact
                                emptyTitle="No upcoming events"
                                emptyText=""
                            />
                            <TextLink href="/events" className="mt-4">
                                View all events
                            </TextLink>
                        </div>
                    </div>
                </div>
            </section>

            <section className="container-page py-16 sm:py-20">
                <SectionHeading
                    title={sectionPages.programs?.title || "Academic programs"}
                    link={["View programs", "/programs"]}
                />
                {sectionPages.programs && (
                    <p className="mb-6 max-w-2xl text-muted-foreground">
                        {sectionPages.programs.summary}
                    </p>
                )}
                {programs.items.length ? (
                    <ContentCards records={programs} />
                ) : (
                    <div className="rounded-xl border-l-4 border-ccs-yellow bg-ccs-soft px-5 py-6 sm:px-8">
                        <h3 className="text-lg font-semibold">
                            No programs published
                        </h3>
                        <p className="mt-1 text-muted-foreground">
                            Check back for updates.
                        </p>
                    </div>
                )}
            </section>

            <section className="container-page pb-16 sm:pb-20">
                <SectionHeading
                    title={sectionPages.news?.title || "News & updates"}
                    link={["All news", "/news"]}
                    icon={Newspaper}
                />
                {sectionPages.news && (
                    <p className="mb-6 max-w-2xl text-muted-foreground">
                        {sectionPages.news.summary}
                    </p>
                )}
                <ContentCards
                    records={news}
                    emptyTitle="No news yet"
                    emptyText=""
                />
            </section>

            <CampusStats />

            <section className="container-page pt-16 sm:pt-20">
                <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-ccs-yellow px-6 py-8 sm:flex-row sm:items-center sm:px-10 sm:py-10">
                    <div>
                        <h2 className="text-2xl font-semibold">
                            {home.portalTitle}
                        </h2>
                        <p className="mt-1 max-w-md text-foreground/80">
                            {home.portalDescription}
                        </p>
                    </div>
                    <Button asChild size="lg" variant="green">
                        <Link href="/login">{home.portalButton}</Link>
                    </Button>
                </div>
            </section>
        </PublicLayout>
    );
}
