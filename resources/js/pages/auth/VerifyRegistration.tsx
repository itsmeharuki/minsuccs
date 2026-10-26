import { Link, useForm, usePage } from "@inertiajs/react";
import { useEffect, useState } from "react";
import RegistrationLayout from "@/layouts/RegistrationLayout";
import { Field } from "@/components/shared";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { Shared } from "@/types";

export default function VerifyRegistration({
    email,
    resendAt,
}: {
    email: string;
    resendAt: string;
}) {
    const form = useForm({ code: "" });
    const resend = useForm({});
    const { flash } = usePage<Shared>().props;
    const [now, setNow] = useState(Date.now());
    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
    }, []);
    const remaining = Math.max(
        0,
        Math.ceil((new Date(resendAt).getTime() - now) / 1000),
    );
    return (
        <RegistrationLayout
            title="Verify your email"
            description={`Enter the 6-digit code sent to ${email}. The code expires in 10 minutes.`}
        >
            {flash.success && (
                <p
                    role="status"
                    className="mt-6 rounded border border-ccs-green/20 p-4 text-sm"
                >
                    {flash.success}
                </p>
            )}
            <form
                className="mt-8 grid max-w-sm gap-5"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post("/register/verify", {
                        onFinish: () => form.reset("code"),
                    });
                }}
            >
                <Field
                    id="code"
                    label="Verification code"
                    error={form.errors.code}
                >
                    <Input
                        id="code"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        pattern="[0-9]{6}"
                        maxLength={6}
                        minLength={6}
                        required
                        autoFocus
                        value={form.data.code}
                        aria-invalid={!!form.errors.code || undefined}
                        onChange={(event) =>
                            form.setData(
                                "code",
                                event.target.value
                                    .replace(/\D/g, "")
                                    .slice(0, 6),
                            )
                        }
                        className="h-12 text-xl tracking-[.4em]"
                    />
                </Field>
                <Button type="submit" disabled={form.processing}>
                    {form.processing ? "Verifying…" : "Verify email"}
                </Button>
            </form>
            {(resend.errors as Record<string, string>).email && (
                <p role="alert" className="mt-4 text-sm text-destructive">
                    {(resend.errors as Record<string, string>).email}
                </p>
            )}
            <Button
                variant="outline"
                className="mt-5"
                disabled={resend.processing || remaining > 0}
                onClick={() => resend.post("/register/resend")}
            >
                {remaining > 0 ? `Resend code in ${remaining}s` : "Resend code"}
            </Button>
            <p className="mt-6 text-sm text-muted-foreground">
                Check your spam folder.{" "}
                <Link
                    href="/register"
                    className="text-ccs-green-deep underline"
                >
                    Change registration details
                </Link>
            </p>
        </RegistrationLayout>
    );
}
