import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import {
    LayoutDashboard,
    GraduationCap,
    Megaphone,
    CalendarDays,
    UserRound,
    Settings,
    LogOut,
    ArrowUpRight,
    Menu,
    X,
    Users,
    Newspaper,
    FileText,
    Image,
    BookOpen,
    ShieldCheck,
    ChevronRight,
} from "lucide-react";
import { Brand } from "./PublicLayout";
import { labels } from "../components/shared";
import type { Shared } from "../types";
const studentNav = [
    { key: "dashboard", icon: LayoutDashboard },
    { key: "grades", icon: GraduationCap },
    { key: "announcements", icon: Megaphone },
    { key: "events", icon: CalendarDays },
    { key: "profile", icon: UserRound },
    { key: "settings", icon: Settings },
];
const adminNav = [
    { key: "dashboard", icon: LayoutDashboard },
    { key: "students", icon: Users },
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
    const [isMobile, setIsMobile] = useState(
        () => window.matchMedia("(max-width:1020px)").matches,
    );
    const sidebar = useRef<HTMLElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        const query = window.matchMedia("(max-width:1020px)");
        const update = () => setIsMobile(query.matches);
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    }, []);
    useEffect(() => {
        if (!open || !isMobile) return;
        const priorOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        const focusable = () =>
            Array.from(
                sidebar.current?.querySelectorAll<HTMLElement>(
                    "a[href],button:not([disabled])",
                ) || [],
            ).filter((el) => el.getClientRects().length);
        focusable()[0]?.focus();
        function close(e: KeyboardEvent) {
            if (e.key === "Escape") {
                setOpen(false);
                trigger.current?.focus();
            }
            if (e.key === "Tab") {
                const items = focusable();
                const first = items[0],
                    last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last?.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first?.focus();
                }
            }
        }
        document.addEventListener("keydown", close);
        return () => {
            document.removeEventListener("keydown", close);
            document.body.style.overflow = priorOverflow;
        };
    }, [open, isMobile]);
    return (
        <div className="portal-shell">
            <Head title={title || labels[section]} />
            <a className="skip-link" href="#portal-main">
                Skip to content
            </a>
            {open && (
                <button
                    className="sidebar-backdrop"
                    onClick={() => setOpen(false)}
                    aria-label="Close sidebar"
                />
            )}
            <aside
                ref={sidebar}
                inert={isMobile && !open}
                aria-hidden={isMobile && !open ? true : undefined}
                className={`portal-sidebar ${open ? "is-open" : ""}`}
            >
                <div className="sidebar-brand">
                    <Brand compact />
                    <button
                        className="sidebar-close"
                        onClick={() => {
                            setOpen(false);
                            trigger.current?.focus();
                        }}
                        aria-label="Close navigation"
                    >
                        <X size={20} />
                    </button>
                </div>
                <span className="sidebar-label">
                    {role === "admin" ? "ADMINISTRATION" : "STUDENT PORTAL"}
                </span>
                <nav aria-label="Portal navigation">
                    {(role === "admin" ? adminNav : studentNav).map(
                        ({ key, icon: Icon }) => (
                            <Link
                                key={key}
                                href={`/${role}/${key}`}
                                className={section === key ? "selected" : ""}
                                aria-current={
                                    section === key ? "page" : undefined
                                }
                                onClick={() => setOpen(false)}
                            >
                                <Icon size={19} />
                                {labels[key]}
                            </Link>
                        ),
                    )}
                </nav>
                <div className="sidebar-bottom">
                    <Link href="/">
                        College website
                        <ArrowUpRight size={16} />
                    </Link>
                    <Link href="/logout" method="post" as="button">
                        <LogOut size={17} />
                        Sign out
                    </Link>
                </div>
            </aside>
            <div className="portal-body">
                <header className="portal-topbar">
                    <div>
                        <button
                            ref={trigger}
                            className="menu-toggle"
                            aria-label="Open portal navigation"
                            aria-expanded={open}
                            onClick={() => setOpen(!open)}
                        >
                            <Menu size={23} />
                        </button>
                        <span>
                            {role === "admin"
                                ? "Admin console"
                                : "Student portal"}
                        </span>
                        <ChevronRight size={14} />
                        <strong>{labels[section]}</strong>
                    </div>
                    <div className="account-mini">
                        <span>
                            {auth.user?.name}
                            <small>
                                {role === "admin" ? "Administrator" : "Student"}
                            </small>
                        </span>
                        <span className="avatar">
                            {auth.user?.name
                                .split(" ")
                                .map((s) => s[0])
                                .slice(0, 2)
                                .join("")}
                        </span>
                    </div>
                </header>
                <main id="portal-main" className="portal-main">
                    {flash.success && (
                        <div className="success-notice" role="status">
                            {flash.success}
                        </div>
                    )}
                    {children}
                </main>
                <footer className="portal-footer">
                    MinSU · College of Computer Studies{" "}
                    <span>Development preview</span>
                </footer>
            </div>
        </div>
    );
}
