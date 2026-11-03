import { Head, Link, useForm, usePage } from "@inertiajs/react";
import { useState } from "react";
import {
    ArrowLeft,
    ArrowRight,
    Eye,
    EyeOff,
    Mail,
    LockKeyhole,
} from "lucide-react";
import { CcsLogo, SchoolSeal } from "@/components/brand";
import { Field } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Shared } from "@/types";
export default function Login() {
    const { branding } = usePage<Shared>().props.site;
    const [show, setShow] = useState(false);
    const f = useForm({ email: "", password: "", remember: false });
    return (
        <>
            <Head title="Sign in" />
            <div className="ccs-band auth-band" />
            <main className="public-login grid min-h-[calc(100dvh-4px)] lg:grid-cols-[1.1fr_1fr]">
                <section className="login-identity relative isolate hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
                    {branding.campusImage && (
                        <img
                            src={branding.campusImage.url}
                            alt=""
                            className="absolute inset-0 -z-20 size-full object-cover"
                        />
                    )}
                    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#fffbeb] via-[#fffbeb]/80 to-ccs-yellow/30" />
                    <Link
                        href="/"
                        className="inline-flex w-fit items-center gap-1.5 rounded-md bg-white/80 px-3 py-1.5 text-sm font-medium text-ccs-green-deep backdrop-blur hover:bg-white"
                    >
                        <ArrowLeft className="size-4" />
                        College website
                    </Link>
                    <div>
                        <CcsLogo className="size-32" size={128} />
                        <h2 className="mt-6 text-5xl leading-[1.05] font-semibold tracking-[-0.035em]">
                            {branding.collegeName}
                        </h2>
                        <p className="mt-3 text-lg text-foreground/80">
                            Sign in to your account
                        </p>
                        <div className="mt-8 flex items-center gap-3 border-t border-ccs-green/20 pt-6">
                            <SchoolSeal className="size-10" size={40} />
                            <span className="text-sm font-medium">
                                {branding.universityName}
                            </span>
                        </div>
                    </div>
                </section>

                <section className="login-panel flex flex-col px-4 py-6 sm:px-10 lg:px-16">
                    <div className="flex items-center justify-between gap-4 lg:hidden">
                        <Link
                            href="/"
                            className="flex items-center gap-2.5"
                            aria-label={`${branding.collegeShort} home`}
                        >
                            <CcsLogo className="size-16 shrink-0" size={64} />
                            <SchoolSeal className="size-7 shrink-0" size={28} />
                            <span className="leading-tight">
                                <span className="block text-xs text-muted-foreground">
                                    {branding.universityName}
                                </span>
                                <strong className="block font-display text-sm font-semibold text-ccs-green-deep">
                                    {branding.collegeName}
                                </strong>
                            </span>
                        </Link>
                    </div>
                    <div className="login-card mx-auto my-auto w-full max-w-sm py-10">
                        <p className="public-eyebrow mb-3">CCS Portal</p>
                        <h1 className="text-3xl font-semibold">Sign in</h1>
                        <p className="mt-2 text-muted-foreground">
                            Enter your account email and password.
                        </p>
                        <form
                            className="mt-8 grid gap-5"
                            onSubmit={(e) => {
                                e.preventDefault();
                                f.post("/login", {
                                    onFinish: () => f.reset("password"),
                                });
                            }}
                        >
                            <Field
                                id="email"
                                label="Email address"
                                error={f.errors.email}
                            >
                                <div className="login-field relative">
                                    <Mail
                                        className="login-field-icon"
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        placeholder="you@example.com"
                                        required
                                        autoFocus
                                        className="h-12 pl-12"
                                        value={f.data.email}
                                        aria-invalid={
                                            !!f.errors.email || undefined
                                        }
                                        onChange={(e) =>
                                            f.setData("email", e.target.value)
                                        }
                                    />
                                </div>
                            </Field>
                            <Field
                                id="password"
                                label="Password"
                                error={f.errors.password}
                            >
                                <div className="login-field relative">
                                    <LockKeyhole
                                        className="login-field-icon"
                                        strokeWidth={1.6}
                                        aria-hidden="true"
                                    />
                                    <Input
                                        id="password"
                                        type={show ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        required
                                        className="h-12 pr-12 pl-12"
                                        value={f.data.password}
                                        aria-invalid={
                                            !!f.errors.password || undefined
                                        }
                                        onChange={(e) =>
                                            f.setData(
                                                "password",
                                                e.target.value,
                                            )
                                        }
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="absolute top-0 right-0 size-12 text-muted-foreground"
                                        aria-label={
                                            show
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        aria-controls="password"
                                        aria-pressed={show}
                                        onClick={() => setShow(!show)}
                                    >
                                        {show ? (
                                            <EyeOff aria-hidden="true" />
                                        ) : (
                                            <Eye aria-hidden="true" />
                                        )}
                                    </Button>
                                </div>
                            </Field>
                            <div className="flex items-center gap-2">
                                <Checkbox
                                    id="remember"
                                    checked={f.data.remember}
                                    onCheckedChange={(v) =>
                                        f.setData("remember", v === true)
                                    }
                                />
                                <Label
                                    htmlFor="remember"
                                    className="font-normal"
                                >
                                    Remember me on this device
                                </Label>
                            </div>
                            <Button
                                type="submit"
                                size="lg"
                                variant="default"
                                disabled={f.processing}
                            >
                                {f.processing ? "Signing in…" : "Sign in"}
                            </Button>
                        </form>
                        <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">
                            New student?{" "}
                            <Link
                                href="/register"
                                className="font-medium text-ccs-green-deep underline"
                            >
                                Sign up
                            </Link>
                            .
                            <span className="mt-2 block">
                                For other account concerns, contact your college
                                administrator.
                            </span>
                        </p>
                    </div>
                    <p className="text-center text-xs text-muted-foreground lg:text-left">
                        {branding.universityName}
                    </p>
                </section>
            </main>
        </>
    );
}
