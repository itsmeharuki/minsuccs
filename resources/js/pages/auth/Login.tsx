import { useForm } from "@inertiajs/react";
import AuthLink from "@/components/AuthLink";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";
import RegistrationLayout from "@/layouts/RegistrationLayout";
import { Field } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
export default function Login() {
    const [show, setShow] = useState(false);
    const f = useForm({ email: "", password: "", remember: false });
    return (
        <RegistrationLayout
            title="Sign in"
            description="Welcome back. Enter your details to access your account."
            signIn
        >
            <form
                className="mt-8 grid gap-5"
                onSubmit={(e) => {
                    e.preventDefault();
                    f.post("/login", {
                        onFinish: () => f.reset("password"),
                    });
                }}
            >
                <Field id="email" label="Email address" error={f.errors.email}>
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
                            inputMode="email"
                            autoCapitalize="none"
                            spellCheck={false}
                            className="h-12 pl-12"
                            value={f.data.email}
                            aria-invalid={!!f.errors.email || undefined}
                            onChange={(e) => f.setData("email", e.target.value)}
                        />
                    </div>
                </Field>
                <Field id="password" label="Password" error={f.errors.password}>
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
                            aria-invalid={!!f.errors.password || undefined}
                            onChange={(e) =>
                                f.setData("password", e.target.value)
                            }
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="absolute top-0 right-0 size-12 text-muted-foreground"
                            aria-label={
                                show ? "Hide password" : "Show password"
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
                <div className="flex min-h-11 items-center gap-3">
                    <Checkbox
                        id="remember"
                        checked={f.data.remember}
                        onCheckedChange={(v) =>
                            f.setData("remember", v === true)
                        }
                    />
                    <Label htmlFor="remember" className="font-normal">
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
                    <ArrowRight className="size-4" aria-hidden="true" />
                </Button>
            </form>
            <p className="mt-8 border-t pt-6 text-sm text-muted-foreground">
                New student?{" "}
                <AuthLink
                    href="/register"
                    className="inline-flex min-h-11 items-center font-semibold text-ccs-green-deep underline underline-offset-4"
                >
                    Sign up
                </AuthLink>
                .
            </p>
        </RegistrationLayout>
    );
}
