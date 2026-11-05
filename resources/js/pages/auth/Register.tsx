import { useForm } from "@inertiajs/react";
import AuthLink from "@/components/AuthLink";
import { useState } from "react";
import {
    ArrowRight,
    Eye,
    EyeOff,
    GraduationCap,
    IdCard,
    KeyRound,
    Layers3,
    LockKeyhole,
    Mail,
    UserRound,
    type LucideIcon,
} from "lucide-react";
import RegistrationLayout from "@/layouts/RegistrationLayout";
import { Field } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";

type TextField =
    | "student_number"
    | "first_name"
    | "last_name"
    | "middle_name"
    | "email"
    | "section"
    | "password"
    | "password_confirmation";
const fields: Array<{
    key: TextField | "year_level";
    label: string;
    placeholder: string;
    icon: LucideIcon;
    type?: string;
    autoComplete?: string;
    optional?: boolean;
}> = [
    {
        key: "first_name",
        label: "First name",
        placeholder: "First name",
        icon: UserRound,
        autoComplete: "given-name",
    },
    {
        key: "last_name",
        label: "Last name",
        placeholder: "Last name",
        icon: UserRound,
        autoComplete: "family-name",
    },
    {
        key: "middle_name",
        label: "Middle name (optional)",
        placeholder: "Optional",
        icon: UserRound,
        autoComplete: "additional-name",
        optional: true,
    },
    {
        key: "student_number",
        label: "Student ID number",
        placeholder: "Student ID",
        icon: IdCard,
    },
    {
        key: "year_level",
        label: "Year level",
        placeholder: "Year",
        icon: GraduationCap,
    },
    { key: "section", label: "Section", placeholder: "e.g. 2A", icon: Layers3 },
    {
        key: "email",
        label: "Email address",
        placeholder: "you@minsu.edu.ph",
        icon: Mail,
        type: "email",
        autoComplete: "email",
    },
    {
        key: "password",
        label: "Password",
        placeholder: "Password",
        icon: LockKeyhole,
        type: "password",
        autoComplete: "new-password",
    },
    {
        key: "password_confirmation",
        label: "Confirm password",
        placeholder: "Confirm",
        icon: KeyRound,
        type: "password",
        autoComplete: "new-password",
    },
];

export default function Register() {
    const [visiblePasswords, setVisiblePasswords] = useState({
        password: false,
        password_confirmation: false,
    });
    const form = useForm({
        student_number: "",
        first_name: "",
        last_name: "",
        middle_name: "",
        email: "",
        year_level: "",
        section: "",
        password: "",
        password_confirmation: "",
        website: "",
    });
    const normalizedEmail = form.data.email.trim().toLowerCase();
    const schoolEmailValid = /^[^\s@]+@minsu\.edu\.ph$/.test(normalizedEmail);
    const emailDomainInvalid =
        normalizedEmail.includes("@") && !schoolEmailValid;
    const renderField = (key: TextField | "year_level") => {
        const { icon: Icon, ...field } = fields.find(
            (field) => field.key === key,
        )!;
        const passwordKey =
            key === "password" || key === "password_confirmation" ? key : null;
        const visible = passwordKey ? visiblePasswords[passwordKey] : false;
        return (
            <div key={key} className="min-w-0">
                <Field id={key} label={field.label} error={form.errors[key]}>
                    <div className="relative">
                        <Icon
                            aria-hidden="true"
                            strokeWidth={1.5}
                            className="pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2 text-muted-foreground"
                        />
                        {key === "year_level" ? (
                            <NativeSelect
                                id="year_level"
                                name="year_level"
                                required
                                className="h-11 pl-9"
                                value={form.data.year_level}
                                aria-invalid={
                                    !!form.errors.year_level || undefined
                                }
                                onChange={(event) =>
                                    form.setData(
                                        "year_level",
                                        event.target.value,
                                    )
                                }
                            >
                                <NativeSelectOption value="">
                                    Select year
                                </NativeSelectOption>
                                {[
                                    "First year",
                                    "Second year",
                                    "Third year",
                                    "Fourth year",
                                ].map((label, index) => (
                                    <NativeSelectOption
                                        key={label}
                                        value={index + 1}
                                    >
                                        {label}
                                    </NativeSelectOption>
                                ))}
                            </NativeSelect>
                        ) : (
                            <Input
                                id={key}
                                name={key}
                                type={visible ? "text" : field.type || "text"}
                                placeholder={field.placeholder}
                                autoComplete={field.autoComplete || "off"}
                                autoCapitalize={
                                    key === "email" ? "none" : undefined
                                }
                                spellCheck={key === "email" ? false : undefined}
                                required={!field.optional}
                                className={`h-11 pl-9${passwordKey ? " pr-12" : ""}`}
                                maxLength={
                                    field.type === "password" || key === "email"
                                        ? 255
                                        : key === "student_number"
                                          ? 50
                                          : key === "section"
                                            ? 30
                                            : 80
                                }
                                minLength={
                                    field.type === "password" ? 12 : undefined
                                }
                                value={form.data[key]}
                                aria-invalid={
                                    !!form.errors[key] ||
                                    (key === "email" && emailDomainInvalid) ||
                                    undefined
                                }
                                aria-describedby={
                                    key === "email"
                                        ? "email-domain-hint"
                                        : undefined
                                }
                                onChange={(event) => {
                                    if (key === "email")
                                        form.clearErrors("email");
                                    form.setData(
                                        key as TextField,
                                        event.target.value,
                                    );
                                }}
                            />
                        )}
                        {passwordKey && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="absolute top-0 right-0 size-11 text-muted-foreground"
                                aria-label={`${visible ? "Hide" : "Show"} ${passwordKey === "password" ? "password" : "password confirmation"}`}
                                aria-controls={key}
                                aria-pressed={visible}
                                onClick={() =>
                                    setVisiblePasswords((current) => ({
                                        ...current,
                                        [passwordKey]: !current[passwordKey],
                                    }))
                                }
                            >
                                {visible ? (
                                    <EyeOff aria-hidden="true" />
                                ) : (
                                    <Eye aria-hidden="true" />
                                )}
                            </Button>
                        )}
                    </div>
                    {key === "email" && (
                        <p
                            id="email-domain-hint"
                            className={`mt-2 text-xs ${emailDomainInvalid ? "font-medium text-destructive" : "text-muted-foreground"}`}
                            role={emailDomainInvalid ? "alert" : undefined}
                        >
                            Use your @minsu.edu.ph email address.
                        </p>
                    )}
                </Field>
            </div>
        );
    };
    return (
        <RegistrationLayout
            wide
            title="Sign up"
            description="Enter your student details to get started."
        >
            <form
                className="mt-7 space-y-5"
                data-registration-form
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!schoolEmailValid) return;
                    form.post("/register", {
                        onFinish: () =>
                            form.reset("password", "password_confirmation"),
                    });
                }}
            >
                <fieldset className="auth-fieldset">
                    <legend>
                        <span>01</span> Student information
                    </legend>
                    <div
                        className="grid gap-4 sm:grid-cols-3"
                        data-registration-row="name"
                    >
                        {renderField("first_name")}
                        {renderField("last_name")}
                        <div className="min-w-0">
                            {renderField("middle_name")}
                        </div>
                    </div>
                    <div
                        className="grid gap-4 sm:grid-cols-2"
                        data-registration-row="contact"
                    >
                        {renderField("student_number")}
                        {renderField("email")}
                    </div>
                    <div
                        className="grid gap-4 sm:grid-cols-2"
                        data-registration-row="academic"
                    >
                        {renderField("year_level")}
                        {renderField("section")}
                    </div>
                </fieldset>
                <fieldset className="auth-fieldset">
                    <legend>
                        <span>02</span> Account security
                    </legend>
                    <div
                        className="grid gap-4 sm:grid-cols-2"
                        data-registration-row="password"
                    >
                        {renderField("password")}
                        {renderField("password_confirmation")}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                        Use 12 or more characters, uppercase and lowercase
                        letters, and a number.
                    </p>
                </fieldset>
                <div className="hidden" aria-hidden="true">
                    <label htmlFor="website">Website</label>
                    <input
                        id="website"
                        name="website"
                        tabIndex={-1}
                        autoComplete="off"
                        value={form.data.website}
                        onChange={(event) =>
                            form.setData("website", event.target.value)
                        }
                    />
                </div>
                <div className="space-y-3 pt-1">
                    <Button
                        type="submit"
                        disabled={form.processing || !schoolEmailValid}
                        className="h-11 w-full"
                    >
                        {form.processing ? "Signing up…" : "Sign up"}
                        <ArrowRight className="size-4" aria-hidden="true" />
                    </Button>
                </div>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <AuthLink
                    href="/login"
                    className="inline-flex min-h-11 items-center font-semibold text-ccs-green-deep underline underline-offset-4"
                >
                    Sign in
                </AuthLink>
            </p>
        </RegistrationLayout>
    );
}
