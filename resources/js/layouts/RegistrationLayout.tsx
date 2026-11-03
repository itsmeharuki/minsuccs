import { Head, Link, usePage } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import type { Shared } from "@/types";
import type { ReactNode } from "react";
import { CcsLogo, SchoolSeal } from "@/components/brand";

export default function RegistrationLayout({
    title,
    description,
    children,
    wide = false,
    signIn = false,
}: {
    title: string;
    description: string;
    children: ReactNode;
    wide?: boolean;
    signIn?: boolean;
}) {
    const { branding } = usePage<Shared>().props.site;
    return (
        <>
            <Head title={title} />
            <div className="ccs-band auth-band" />
            <main
                className={`public-auth auth-shell ${signIn ? "public-login" : ""} ${wide ? "auth-wide" : ""}`}
            >
                <section className="auth-identity">
                    {branding.campusImage && (
                        <img
                            src={branding.campusImage.url}
                            alt=""
                            className="auth-campus"
                        />
                    )}
                    <Link href="/" className="auth-back">
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        College website
                    </Link>
                    <div className="auth-college">
                        <div className="auth-logos">
                            <CcsLogo className="auth-ccs-logo" size={112} />
                            <SchoolSeal
                                className="auth-school-seal"
                                size={56}
                            />
                        </div>
                        <div className="auth-identity-copy">
                            <p className="auth-university">
                                {branding.universityName}
                            </p>
                            <h2>{branding.collegeName}</h2>
                            <p className="auth-identity-note">
                                Your connection to the college.
                            </p>
                        </div>
                    </div>
                    <span className="auth-identity-footer">
                        {branding.collegeShort} · Portal
                    </span>
                </section>
                <section className="auth-form-panel login-panel">
                    <div
                        className={`auth-form-card ${signIn ? "login-card" : ""}`}
                    >
                        <div className="auth-form-heading">
                            <p className="public-eyebrow">
                                {signIn ? "CCS Portal" : "Student portal"}
                            </p>
                            <h1 tabIndex={-1}>{title}</h1>
                            <p className="auth-description">{description}</p>
                        </div>
                        {children}
                    </div>
                    <p className="auth-help">
                        Need help? Contact your college administrator.
                    </p>
                </section>
            </main>
        </>
    );
}
