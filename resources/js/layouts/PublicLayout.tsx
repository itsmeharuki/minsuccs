import { Link, usePage } from "@inertiajs/react";
import {
    ArrowUpRight,
    CalendarDays,
    ChevronRight,
    Megaphone,
    Menu,
} from "lucide-react";
import { useState } from "react";
import { Brand } from "@/components/brand";
import SiteLink from "@/components/SiteLink";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Shared } from "@/types";
export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const { auth, site, publicUpdates = [] } = usePage<Shared>().props;
    const nav =
        site.officers?.enabled &&
        !site.navigation.main.some((link) => link.url === "/its-officers")
            ? [
                  ...site.navigation.main,
                  { label: "ITS officers", url: "/its-officers" },
              ]
            : site.navigation.main;
    const footerLinks = site.footer.groups;
    const path = usePage().url.split("?")[0];
    const isOfficersPage = path === "/its-officers";
    const hasCampusBackdrop = path === "/about" || path.startsWith("/faculty");
    const portal = auth.user?.homePath ?? "/login";
    const active = (href: string) =>
        href === "/" ? path === "/" : path.startsWith(href);
    return (
        <div className="public-site flex min-h-dvh flex-col bg-background">
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
                {publicUpdates.length ? (
                    <aside
                        aria-label="College updates"
                        className="public-updates-banner border-b border-orange-400/30"
                    >
                        <div className="container-page grid divide-y divide-orange-950/10 sm:flex sm:divide-x sm:divide-y-0">
                            {publicUpdates.map(({ kind, title, url }) => {
                                const Icon =
                                    kind === "announcements"
                                        ? Megaphone
                                        : CalendarDays;
                                return (
                                    <Link
                                        key={kind}
                                        href={url}
                                        className="public-updates-link group flex min-h-11 min-w-0 flex-1 items-center gap-2.5 py-2 text-xs focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-orange-950 sm:px-4 sm:first:pl-0 sm:last:pr-0 sm:text-sm"
                                    >
                                        <span
                                            className="public-update-icon"
                                            aria-hidden="true"
                                        >
                                            <Icon strokeWidth={1.6} />
                                        </span>
                                        <span className="min-w-0 flex-1 truncate">
                                            <span className="mr-2 font-bold">
                                                {kind === "announcements"
                                                    ? "Announcement"
                                                    : "Upcoming event"}
                                            </span>
                                            {title}
                                        </span>
                                        <ArrowUpRight
                                            aria-hidden="true"
                                            className="size-4 shrink-0 transition-transform duration-500 ease-out group-hover:translate-x-0.5 group-focus-visible:translate-x-0.5"
                                        />
                                    </Link>
                                );
                            })}
                        </div>
                    </aside>
                ) : (
                    <div className="ccs-band" />
                )}
                <div className="public-navbar container-page flex h-16 items-center justify-between gap-2 sm:gap-4">
                    <Brand />
                    <nav
                        className="hidden shrink-0 items-center gap-0 min-[1440px]:flex"
                        aria-label="Main navigation"
                    >
                        {nav.map(({ label, url: href }) => (
                            <SiteLink
                                key={href}
                                href={href}
                                aria-current={active(href) ? "page" : undefined}
                                className={cn(
                                    "relative shrink-0 whitespace-nowrap rounded-md px-1.5 py-2.5 text-[13px] leading-5 font-medium text-muted-foreground transition-colors hover:text-ccs-green xl:px-2 xl:text-sm",
                                    active(href) && "font-semibold",
                                )}
                            >
                                {label}
                            </SiteLink>
                        ))}
                    </nav>
                    <div className="flex items-center gap-2">
                        <Button asChild className="hidden sm:inline-flex">
                            <a href={portal}>
                                {auth.user
                                    ? auth.user.role !== "student"
                                        ? "Content management"
                                        : "My dashboard"
                                    : "Portal"}
                            </a>
                        </Button>
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="size-11 shrink-0 min-[1440px]:hidden"
                                    aria-label="Open navigation"
                                >
                                    <Menu className="size-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="public-mobile-menu h-dvh w-[min(19rem,86vw)] gap-0 p-0 pb-[env(safe-area-inset-bottom)] [&>[data-slot=sheet-close]]:size-11"
                            >
                                <div className="ccs-band" />
                                <SheetHeader className="shrink-0 border-b bg-ccs-soft py-6 pr-14 pl-5 text-left">
                                    <SheetTitle className="font-display text-ccs-green-deep">
                                        {site.branding.collegeName}
                                    </SheetTitle>
                                    <SheetDescription>
                                        {site.branding.universityName}
                                    </SheetDescription>
                                </SheetHeader>
                                <nav
                                    id="mobile-navigation"
                                    aria-label="Mobile navigation"
                                    className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto overscroll-contain p-3"
                                >
                                    {[
                                        ...nav,
                                        ...site.navigation.additional,
                                    ].map(({ label, url: href }) => (
                                        <SiteLink
                                            key={href}
                                            href={href}
                                            onClick={() => setOpen(false)}
                                            aria-current={
                                                active(href)
                                                    ? "page"
                                                    : undefined
                                            }
                                            className={cn(
                                                "flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent",
                                                active(href) &&
                                                    "bg-ccs-yellow-tint font-semibold text-[#75400f]",
                                            )}
                                        >
                                            {label}
                                            <ChevronRight
                                                className="size-3.5 shrink-0 opacity-50"
                                                aria-hidden="true"
                                            />
                                        </SiteLink>
                                    ))}
                                </nav>
                                <div className="shrink-0 border-t p-4">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="w-full"
                                    >
                                        <a
                                            href={portal}
                                            onClick={() => setOpen(false)}
                                        >
                                            {auth.user
                                                ? "My dashboard"
                                                : "Portal"}
                                        </a>
                                    </Button>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
            <main
                id="main"
                className={cn(
                    "min-w-0 flex-1",
                    hasCampusBackdrop && "public-campus-page",
                    path === "/about" && "public-about-page",
                    isOfficersPage && "flex flex-col [&>.its-officers]:flex-1",
                )}
            >
                {hasCampusBackdrop && site.branding.campusImage && (
                    <div className="public-campus-backdrop" aria-hidden="true">
                        <img src={site.branding.campusImage.url} alt="" />
                    </div>
                )}
                {children}
            </main>
            <footer
                style={isOfficersPage ? { marginTop: 0 } : undefined}
                className={cn(
                    "bg-ccs-soft",
                    isOfficersPage ? "overflow-clip" : "mt-10 sm:mt-16",
                )}
            >
                <div className="ccs-band" />
                <div className="container-page grid grid-cols-2 gap-x-5 gap-y-8 py-10 sm:gap-10 sm:py-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div className="col-span-2 max-w-sm lg:col-span-1">
                        <Brand />
                        <p className="mt-4 text-sm text-muted-foreground">
                            {site.footer.description}
                        </p>
                    </div>
                    {footerLinks.map(({ heading, links }) => (
                        <div key={heading}>
                            <h2 className="text-sm font-semibold">{heading}</h2>
                            <ul className="mt-3 grid gap-2 text-sm">
                                {links.map(({ label, url: href }) => (
                                    <li key={href}>
                                        <SiteLink
                                            href={href}
                                            className="inline-flex min-h-11 items-center py-2 text-muted-foreground transition-colors hover:text-ccs-green sm:min-h-0 sm:py-0"
                                        >
                                            {label}
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div className="col-span-2 border-t pt-6 lg:col-span-1 lg:border-0 lg:pt-0">
                        <h2 className="text-sm font-semibold">
                            {site.home.portalTitle}
                        </h2>
                        <p className="mt-3 text-sm text-muted-foreground">
                            {site.footer.portalDescription}
                        </p>
                        <Link
                            href="/login"
                            className="mt-3 inline-block text-sm font-semibold text-ccs-green hover:underline"
                        >
                            Sign in
                        </Link>
                        <div className="mt-4">
                            <button
                                type="button"
                                data-pwa-install
                                hidden
                                className="min-h-11 rounded-md border border-ccs-green/30 px-4 py-2 text-sm font-semibold text-ccs-green hover:bg-white"
                            >
                                Install MinSU CCS
                            </button>
                            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                                Install from your browser menu. On iPhone or
                                iPad, use Share → Add to Home Screen.
                            </p>
                        </div>
                    </div>
                </div>
                <div className="border-t">
                    <div className="container-page flex flex-col gap-3 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
                        <span>
                            © {new Date().getFullYear()} {site.footer.copyright}
                        </span>
                        <div className="flex flex-wrap gap-x-5 gap-y-2">
                            {site.footer.legalLinks.map(({ label, url }) => (
                                <SiteLink
                                    key={url}
                                    href={url}
                                    className="hover:text-ccs-green"
                                >
                                    {label}
                                </SiteLink>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
