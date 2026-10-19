import { Link, usePage } from "@inertiajs/react";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import type { Shared } from "../types";
const nav = [
    ["Home", "/"],
    ["About CCS", "/about"],
    ["Programs", "/programs"],
    ["Faculty", "/faculty"],
    ["News & updates", "/news"],
    ["Contact", "/contact"],
];
export function Brand({
    light = false,
    compact = false,
}: {
    light?: boolean;
    compact?: boolean;
}) {
    return (
        <Link
            href="/"
            className={`brand ${light ? "brand-light" : ""} ${compact ? "brand-compact" : ""}`}
            aria-label="MinSU CCS home"
        >
            <span className="brand-emblems">
                <img
                    className="brand-emblem brand-emblem-school"
                    src="/assets/images/school%20logo.webp"
                    alt="Mindoro State University seal"
                    width="734"
                    height="734"
                />
                <img
                    className="brand-emblem brand-emblem-department"
                    src="/assets/images/ccslogo.png"
                    alt="MinSU Information Technology department logo"
                    width="1080"
                    height="1080"
                />
            </span>
            <span className="brand-copy">
                <strong>
                    {compact ? "CCS" : "College of Computer Studies"}
                </strong>
                <span>Mindoro State University</span>
            </span>
        </Link>
    );
}
export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [open, setOpen] = useState(false);
    const { auth } = usePage<Shared>().props;
    const path = usePage().url.split("?")[0];
    return (
        <div
            className={
                path === "/about"
                    ? "public-site public-site-plain"
                    : "public-site"
            }
        >
            <a className="skip-link" href="#main">
                Skip to content
            </a>
            <div className="utility-bar">
                <div className="container utility-inner">
                    <span>College website</span>
                    <a
                        href="https://www.minsu.edu.ph/"
                        target="_blank"
                        rel="noreferrer"
                    >
                        University website
                    </a>
                </div>
            </div>
            <header className="public-header">
                <div className="container header-inner">
                    <Brand />
                    <nav className="desktop-nav" aria-label="Main navigation">
                        {nav.map(([label, href]) => (
                            <Link
                                key={href}
                                href={href}
                                aria-current={
                                    path === href ? "page" : undefined
                                }
                                className={path === href ? "active" : ""}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                    <Link
                        className="btn btn-green portal-link"
                        href={
                            auth.user
                                ? `/${auth.user.role}/dashboard`
                                : "/login"
                        }
                    >
                        {auth.user ? "My dashboard" : "Student portal"}
                    </Link>
                    <button
                        className="menu-toggle"
                        aria-label={
                            open ? "Close navigation" : "Open navigation"
                        }
                        aria-expanded={open}
                        aria-controls="mobile-navigation"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? <X /> : <Menu />}
                    </button>
                </div>
                {open && (
                    <nav
                        id="mobile-navigation"
                        className="mobile-nav"
                        aria-label="Mobile navigation"
                    >
                        {[
                            ...nav,
                            ["Announcements", "/announcements"],
                            ["Events", "/events"],
                            ["Gallery", "/gallery"],
                            [
                                "Student portal",
                                auth.user
                                    ? `/${auth.user.role}/dashboard`
                                    : "/login",
                            ],
                        ].map(([label, href]) => (
                            <Link
                                href={href}
                                key={href}
                                onClick={() => setOpen(false)}
                            >
                                {label}
                            </Link>
                        ))}
                    </nav>
                )}
            </header>
            <main id="main">{children}</main>
            <footer className="public-footer">
                <div className="container footer-grid">
                    <div>
                        <Brand light />
                        <p>College information and student portal.</p>
                        <span className="footer-note">
                            Department website · Development preview
                        </span>
                    </div>
                    <div>
                        <h3>College</h3>
                        <Link href="/about">About the college</Link>
                        <Link href="/programs">Academic programs</Link>
                        <Link href="/faculty">Faculty & staff</Link>
                    </div>
                    <div>
                        <h3>Updates</h3>
                        <Link href="/announcements">Announcements</Link>
                        <Link href="/events">College events</Link>
                        <Link href="/gallery">Campus gallery</Link>
                        <Link href="/contact">Contact the college</Link>
                    </div>
                    <div className="footer-portal">
                        <span className="eyebrow">ACCOUNT ACCESS</span>
                        <h3>Student portal</h3>
                        <Link href="/login">Visit the student portal</Link>
                    </div>
                </div>
                <div className="container footer-bottom">
                    <span>
                        © {new Date().getFullYear()} MinSU · College of Computer
                        Studies
                    </span>
                    <div>
                        <Link href="/privacy">Privacy notice</Link>
                        <Link href="/accessibility">Accessibility</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
