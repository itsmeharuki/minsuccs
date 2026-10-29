import { Link, usePage } from "@inertiajs/react";
import { Menu } from "lucide-react";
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
    const { auth, site } = usePage<Shared>().props;
    const nav = site.navigation.main;
    const footerLinks = site.footer.groups;
    const path = usePage().url.split("?")[0];
    const portal = auth.user?.homePath ?? "/login";
    const active = (href: string) =>
        href === "/" ? path === "/" : path.startsWith(href);
    return (
        <div className="flex min-h-dvh flex-col bg-background">
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <header className="sticky top-0 z-40 border-b bg-white/90 backdrop-blur-md supports-[backdrop-filter]:bg-white/80">
                <div className="ccs-band" />
                <div className="container-page flex h-16 items-center justify-between gap-4">
                    <Brand />
                    <nav
                        className="hidden items-center gap-1 lg:flex"
                        aria-label="Main navigation"
                    >
                        {nav.map(({ label, url: href }) => (
                            <SiteLink
                                key={href}
                                href={href}
                                aria-current={active(href) ? "page" : undefined}
                                className={cn(
                                    "relative rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-ccs-green",
                                    active(href) &&
                                        "text-ccs-green after:absolute after:inset-x-3 after:-bottom-[13px] after:h-0.5 after:bg-ccs-yellow",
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
                                    : "Student portal"}
                            </a>
                        </Button>
                        <Sheet open={open} onOpenChange={setOpen}>
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="lg:hidden"
                                    aria-label="Open navigation"
                                >
                                    <Menu className="size-5" />
                                </Button>
                            </SheetTrigger>
                            <SheetContent
                                side="right"
                                className="w-[min(20rem,86vw)] gap-0 p-0"
                            >
                                <div className="ccs-band" />
                                <SheetHeader className="border-b px-5 py-4">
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
                                    className="flex flex-col overflow-y-auto p-3"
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
                                                "rounded-md px-3 py-3 text-[0.95rem] font-medium transition-colors hover:bg-accent",
                                                active(href) &&
                                                    "bg-accent text-ccs-green-deep",
                                            )}
                                        >
                                            {label}
                                        </SiteLink>
                                    ))}
                                </nav>
                                <div className="mt-auto border-t p-4">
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
                                                : "Student portal"}
                                        </a>
                                    </Button>
                                </div>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </header>
            <main id="main" className="flex-1">
                {children}
            </main>
            <footer className="mt-16 bg-ccs-soft">
                <div className="ccs-band" />
                <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
                    <div className="max-w-xs">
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
                                            className="text-muted-foreground transition-colors hover:text-ccs-green"
                                        >
                                            {label}
                                        </SiteLink>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div>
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
