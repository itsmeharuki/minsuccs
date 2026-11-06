import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import {
    CalendarDays,
    Bell,
    CircleCheck,
    GraduationCap,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    ReceiptText,
    Settings,
    UserRound,
    ArrowLeft,
} from "lucide-react";
import { CcsLogo } from "@/components/brand";
import { labels } from "@/components/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import type { Shared } from "@/types";

const navigation = [
    { key: "dashboard", label: "Overview", icon: LayoutDashboard },
    { key: "grades", label: "My grades", icon: GraduationCap },
    { key: "fines", label: "My fines", icon: ReceiptText },
    { key: "announcements", label: "Announcements", icon: Megaphone },
    { key: "events", label: "Events", icon: CalendarDays },
    { key: "profile", label: "My profile", icon: UserRound },
    { key: "settings", label: "Account settings", icon: Settings },
];

function SidebarContent({
    section,
    onNavigate,
}: {
    section: string;
    onNavigate?: () => void;
}) {
    const { auth, site } = usePage<Shared>().props;
    const initials = auth.user?.name
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("");
    return (
        <div className="workspace-sidebar student-sidebar">
            <Link
                href="/student/dashboard"
                className="workspace-brand"
                onClick={onNavigate}
            >
                <span className="workspace-brand-logo">
                    <CcsLogo size={42} />
                </span>
                <span>
                    <strong>
                        {site.branding.universityShort}{" "}
                        {site.branding.collegeShort}
                    </strong>
                    <small>Student portal</small>
                </span>
            </Link>
            <p className="workspace-caption">Academic records</p>
            <nav
                className="workspace-navigation"
                aria-label="Portal navigation"
            >
                {navigation.map(({ key, label, icon: Icon }) => (
                    <div key={key}>
                        {key === "announcements" && (
                            <p className="workspace-caption">College updates</p>
                        )}
                        {key === "profile" && (
                            <p className="workspace-caption">My account</p>
                        )}
                        <Link
                            href={`/student/${key}`}
                            prefetch={["hover", "click"]}
                            cacheFor="10s"
                            onClick={onNavigate}
                            aria-current={section === key ? "page" : undefined}
                        >
                            <Icon aria-hidden="true" />
                            <span>{label}</span>
                        </Link>
                    </div>
                ))}
            </nav>
            <div className="workspace-sidebar-foot">
                <div className="workspace-person">
                    <span className="workspace-avatar" aria-hidden="true">
                        {auth.user?.avatar ? (
                            <img
                                src={auth.user.avatar}
                                alt=""
                                className="size-full rounded-full object-cover"
                            />
                        ) : (
                            initials
                        )}
                    </span>
                    <span>
                        <strong>{auth.user?.name}</strong>
                        <small>Student</small>
                    </span>
                </div>
                <Link href="/" onClick={onNavigate}>
                    College website <span aria-hidden="true">↗</span>
                </Link>
                <Link href="/logout" method="post" as="button">
                    <LogOut aria-hidden="true" />
                    Sign out
                </Link>
            </div>
        </div>
    );
}

export default function PortalLayout({
    section,
    children,
    title,
}: {
    section: string;
    children: React.ReactNode;
    title?: string;
}) {
    const page = usePage<Shared>();
    const { auth, flash, site } = page.props;
    const [open, setOpen] = useState(false);
    useEffect(() => {
        setOpen(false);
    }, [page.url]);
    const initials = auth.user?.name
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("");
    const current =
        navigation.find((item) => item.key === section)?.label ??
        labels[section];
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <div className="workspace-shell student-workspace">
                <Head title={title || current} />
                <a className="skip-link" href="#portal-main">
                    Skip to content
                </a>
                <aside className="workspace-desktop-sidebar">
                    <SidebarContent section={section} />
                </aside>
                <SheetContent
                    side="left"
                    className="workspace-mobile-sheet student-mobile-sheet"
                >
                    <SheetTitle className="sr-only">
                        Student navigation
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                        Navigate your grades, fines, college updates and
                        account.
                    </SheetDescription>
                    <SidebarContent
                        section={section}
                        onNavigate={() => setOpen(false)}
                    />
                </SheetContent>
                <div className="workspace-body">
                    <header className="workspace-topbar">
                        <div className="workspace-topbar-start">
                            <SheetTrigger asChild>
                                <Button
                                    variant="ghost"
                                    className="workspace-menu-button"
                                    aria-label="Open portal navigation"
                                >
                                    <Menu aria-hidden="true" />
                                </Button>
                            </SheetTrigger>
                            <div className="workspace-breadcrumb">
                                <small>Student portal</small>
                                <strong>{current}</strong>
                            </div>
                        </div>
                        <div className="student-topbar-actions">
                            <a
                                className="student-notifications-link"
                                href="/notifications"
                            >
                                <Bell aria-hidden="true" />
                                <span>App & notifications</span>
                            </a>
                            <Link
                                href="/student/profile"
                                prefetch={["hover", "click"]}
                                cacheFor="10s"
                                className="workspace-topbar-person"
                                aria-label="View your student profile"
                            >
                                <span>
                                    <strong>{auth.user?.name}</strong>
                                    <small>Student</small>
                                </span>
                                <span
                                    className="workspace-avatar"
                                    aria-hidden="true"
                                >
                                    {auth.user?.avatar ? (
                                        <img src={auth.user.avatar} alt="" />
                                    ) : (
                                        initials
                                    )}
                                </span>
                            </Link>
                        </div>
                    </header>
                    <main id="portal-main" className="workspace-content">
                        <nav
                            aria-label="Page shortcuts"
                            className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm font-medium text-orange-800"
                        >
                            {section !== "dashboard" && (
                                <Link
                                    href="/student/dashboard"
                                    className="inline-flex min-h-11 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
                                >
                                    <ArrowLeft
                                        aria-hidden="true"
                                        className="size-4"
                                    />
                                    Back to overview
                                </Link>
                            )}
                            <Link
                                href="/"
                                className="inline-flex min-h-11 items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4"
                            >
                                College website
                                <span aria-hidden="true">↗</span>
                            </Link>
                        </nav>
                        {flash.success && (
                            <Alert
                                role="status"
                                className="mb-6 border-ccs-green/30 bg-ccs-green-soft text-ccs-green-deep"
                            >
                                <CircleCheck />
                                <AlertDescription>
                                    {flash.success}
                                </AlertDescription>
                            </Alert>
                        )}
                        {children}
                    </main>
                    <footer className="workspace-footer">
                        {site.branding.universityName} ·{" "}
                        {site.branding.collegeName}
                        <button type="button" data-pwa-install hidden>
                            Install MinSU CCS
                        </button>
                    </footer>
                </div>
            </div>
        </Sheet>
    );
}
