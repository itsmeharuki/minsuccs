import { Head, Link, usePage } from "@inertiajs/react";
import { useState } from "react";
import {
    ArrowUpRight,
    BookOpen,
    CalendarDays,
    CircleCheck,
    FileText,
    GraduationCap,
    Image,
    LayoutDashboard,
    LogOut,
    Megaphone,
    Menu,
    Newspaper,
    ReceiptText,
    Settings,
    ShieldCheck,
    UserRound,
    Users,
    type LucideIcon,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { labels } from "@/components/shared";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { Shared } from "@/types";
type Item = { key: string; icon: LucideIcon };
const studentNav: Item[] = [
    { key: "dashboard", icon: LayoutDashboard },
    { key: "grades", icon: GraduationCap },
    { key: "fines", icon: ReceiptText },
    { key: "announcements", icon: Megaphone },
    { key: "events", icon: CalendarDays },
    { key: "profile", icon: UserRound },
    { key: "settings", icon: Settings },
];
const adminNav: Item[] = [
    { key: "dashboard", icon: LayoutDashboard },
    { key: "students", icon: Users },
    { key: "fines", icon: ReceiptText },
    { key: "announcements", icon: Megaphone },
    { key: "news", icon: Newspaper },
    { key: "events", icon: CalendarDays },
    { key: "pages", icon: FileText },
    { key: "programs", icon: BookOpen },
    { key: "faculty", icon: Users },
    { key: "gallery", icon: Image },
    { key: "audit-logs", icon: ShieldCheck },
    { key: "settings", icon: Settings },
];
function SidebarContent({
    role,
    section,
    onNavigate,
}: {
    role: "admin" | "student";
    section: string;
    onNavigate?: () => void;
}) {
    return (
        <>
            <div className="flex h-16 items-center border-b px-4">
                <Brand compact />
            </div>
            <p className="px-5 pt-5 pb-2 text-xs font-medium text-muted-foreground">
                {role === "admin" ? "Administration" : "Student portal"}
            </p>
            <nav
                aria-label="Portal navigation"
                className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3"
            >
                {(role === "admin" ? adminNav : studentNav).map(
                    ({ key, icon: Icon }) => (
                        <Link
                            key={key}
                            href={`/${role}/${key}`}
                            prefetch
                            onClick={onNavigate}
                            aria-current={section === key ? "page" : undefined}
                            className={cn(
                                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
                                section === key &&
                                    "bg-secondary text-secondary-foreground shadow-[inset_3px_0_0_var(--ccs-yellow-strong)]",
                            )}
                        >
                            <Icon className="size-[1.1rem]" aria-hidden />
                            {labels[key]}
                        </Link>
                    ),
                )}
            </nav>
            <div className="grid gap-0.5 border-t p-3">
                <Link
                    href="/"
                    className="flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                >
                    College website
                    <ArrowUpRight className="size-4" aria-hidden />
                </Link>
                <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-left text-sm font-medium text-muted-foreground hover:bg-accent hover:text-destructive"
                >
                    <LogOut className="size-4" aria-hidden />
                    Sign out
                </Link>
            </div>
        </>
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
    const { auth, flash } = usePage<Shared>().props;
    const role = auth.user?.role || "student";
    const [open, setOpen] = useState(false);
    const initials = auth.user?.name
        .split(" ")
        .map((s) => s[0])
        .slice(0, 2)
        .join("");
    return (
        <div className="min-h-dvh bg-ccs-soft">
            <Head title={title || labels[section]} />
            <a className="skip-link" href="#portal-main">
                Skip to content
            </a>
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r bg-white lg:flex">
                <div className="ccs-band" />
                <SidebarContent role={role} section={section} />
            </aside>
            <Sheet open={open} onOpenChange={setOpen}>
                <SheetContent
                    side="left"
                    className="w-[min(18rem,86vw)] gap-0 p-0"
                >
                    <SheetTitle className="sr-only">
                        Portal navigation
                    </SheetTitle>
                    <SheetDescription className="sr-only">
                        {role === "admin" ? "Admin console" : "Student portal"}{" "}
                        sections
                    </SheetDescription>
                    <div className="ccs-band" />
                    <SidebarContent
                        role={role}
                        section={section}
                        onNavigate={() => setOpen(false)}
                    />
                </SheetContent>
            </Sheet>
            <div className="flex min-h-dvh flex-col lg:pl-64">
                <header className="sticky top-0 z-20 border-b bg-white/90 backdrop-blur-md">
                    <div className="ccs-band lg:hidden" />
                    <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                        <div className="flex min-w-0 items-center gap-2 text-sm">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="-ml-2 lg:hidden"
                                aria-label="Open portal navigation"
                                aria-expanded={open}
                                onClick={() => setOpen(true)}
                            >
                                <Menu className="size-5" />
                            </Button>
                            <span className="hidden text-muted-foreground sm:inline">
                                {role === "admin"
                                    ? "Admin console"
                                    : "Student portal"}
                            </span>
                            <span
                                className="hidden text-muted-foreground sm:inline"
                                aria-hidden
                            >
                                /
                            </span>
                            <strong className="truncate font-semibold">
                                {labels[section]}
                            </strong>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="hidden text-right leading-tight sm:block">
                                <span className="block text-sm font-medium">
                                    {auth.user?.name}
                                </span>
                                <span className="text-xs text-muted-foreground">
                                    {role === "admin"
                                        ? "Administrator"
                                        : "Student"}
                                </span>
                            </span>
                            <span
                                className="flex size-9 items-center justify-center rounded-full bg-ccs-yellow font-display text-sm font-semibold text-foreground overflow-hidden border border-border/60 shadow-xs"
                                aria-hidden
                            >
                                {auth.user?.avatar ? (
                                    <img
                                        src={auth.user.avatar}
                                        alt={auth.user.name}
                                        className="size-full object-cover"
                                    />
                                ) : (
                                    initials
                                )}
                            </span>
                        </div>
                    </div>
                </header>
                <main
                    id="portal-main"
                    className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8"
                >
                    {flash.success && (
                        <Alert
                            role="status"
                            className="mb-6 border-ccs-green/30 bg-ccs-green-soft text-ccs-green-deep"
                        >
                            <CircleCheck className="text-ccs-green" />
                            <AlertDescription className="text-secondary-foreground">
                                {flash.success}
                            </AlertDescription>
                        </Alert>
                    )}
                    {children}
                </main>
                <footer className="border-t px-4 py-4 text-xs text-muted-foreground sm:px-6 lg:px-8">
                    Mindoro State University – Main Campus, College of Computer
                    Studies. Development preview.
                </footer>
            </div>
        </div>
    );
}
