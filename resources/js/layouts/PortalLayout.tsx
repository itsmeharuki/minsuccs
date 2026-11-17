import { Head, Link, router, usePage } from "@inertiajs/react";
import { DropdownMenu } from "radix-ui";
import { type CSSProperties, useEffect, useState } from "react";
import {
    CalendarDays,
    Bell,
    CircleCheck,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    ReceiptText,
    Settings,
    UserRound,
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
import StudentConfirmation from "@/components/student/StudentConfirmation";

const navigation = [
    { key: "dashboard", label: "Overview", icon: LayoutDashboard },
    { key: "fines", label: "My fines", icon: ReceiptText },
    { key: "announcements", label: "Announcements", icon: Megaphone },
    { key: "events", label: "Events", icon: CalendarDays },
    { key: "settings", label: "Account settings", icon: Settings },
];

function SidebarContent({
    section,
    onNavigate,
}: {
    section: string;
    onNavigate?: () => void;
}) {
    const { site } = usePage<Shared>().props;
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
            <p className="workspace-caption">Student tools</p>
            <nav
                className="workspace-navigation"
                aria-label="Portal navigation"
            >
                {navigation.map(({ key, label, icon: Icon }) => (
                    <div key={key}>
                        {key === "announcements" && (
                            <p className="workspace-caption">College updates</p>
                        )}
                        {key === "settings" && (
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
                <Link href="/" onClick={onNavigate}>
                    College website <span aria-hidden="true">↗</span>
                </Link>
            </div>
        </div>
    );
}

export default function PortalLayout({
    section,
    children,
    title,
    compact = false,
}: {
    section: string;
    children: React.ReactNode;
    title?: string;
    compact?: boolean;
}) {
    const page = usePage<Shared>();
    const { auth, flash, site } = page.props;
    const [open, setOpen] = useState(false);
    const [accountOpen, setAccountOpen] = useState(false);
    const [logoutOpen, setLogoutOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    useEffect(() => {
        setOpen(false);
        setAccountOpen(false);
    }, [page.url]);
    const current =
        navigation.find((item) => item.key === section)?.label ??
        labels[section];
    return (
        <Sheet open={open} onOpenChange={setOpen}>
            <div
                className="workspace-shell student-workspace"
                style={
                    {
                        "--student-campus-image": site.branding.campusImage
                            ? `url(${JSON.stringify(site.branding.campusImage.url)})`
                            : "none",
                    } as CSSProperties
                }
            >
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
                        Navigate your fines, college updates and account.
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
                                <strong>{current}</strong>
                            </div>
                        </div>
                        <div className="student-topbar-actions">
                            <a
                                className="student-notifications-link"
                                href="/notifications"
                                aria-label="Notifications"
                                title="Notifications"
                            >
                                <Bell aria-hidden="true" />
                            </a>
                            <DropdownMenu.Root
                                open={accountOpen}
                                onOpenChange={setAccountOpen}
                            >
                                <DropdownMenu.Trigger asChild>
                                    <button
                                        type="button"
                                        className="student-account-trigger"
                                        aria-label="Open student account menu"
                                    >
                                        {auth.user?.avatar ? (
                                            <img
                                                src={auth.user.avatar}
                                                alt=""
                                            />
                                        ) : (
                                            <span aria-hidden="true">
                                                {auth.user?.name
                                                    .split(" ")
                                                    .map((part) => part[0])
                                                    .slice(0, 2)
                                                    .join("")}
                                            </span>
                                        )}
                                    </button>
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal>
                                    <DropdownMenu.Content
                                        className="student-account-menu"
                                        align="end"
                                        sideOffset={8}
                                        collisionPadding={12}
                                    >
                                        <DropdownMenu.Item asChild>
                                            <Link href="/student/profile">
                                                <UserRound aria-hidden="true" />
                                                My profile
                                            </Link>
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Separator className="student-account-separator" />
                                        <DropdownMenu.Item asChild>
                                            <button
                                                type="button"
                                                disabled={loggingOut}
                                                onClick={() =>
                                                    setLogoutOpen(true)
                                                }
                                            >
                                                <LogOut aria-hidden="true" />
                                                Log out
                                            </button>
                                        </DropdownMenu.Item>
                                    </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                            </DropdownMenu.Root>
                        </div>
                    </header>
                    <main
                        id="portal-main"
                        className={`workspace-content ${compact || ["profile", "settings"].includes(section) ? "workspace-content-compact" : ""}`}
                    >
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
                <StudentConfirmation
                    open={logoutOpen}
                    onOpenChange={setLogoutOpen}
                    title="Log out of your account?"
                    description="You will need to sign in again to access your student portal."
                    action="Log out"
                    busy={loggingOut}
                    onConfirm={() => {
                        if (loggingOut) return;
                        setLoggingOut(true);
                        router.post(
                            "/logout",
                            {},
                            { onFinish: () => setLoggingOut(false) },
                        );
                    }}
                />
            </div>
        </Sheet>
    );
}
