import { Link, useForm } from "@inertiajs/react";
import RegistrationLayout from "@/layouts/RegistrationLayout";
import { Field } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";

export default function Register() {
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
    const fields: Array<{
        key:
            | "student_number"
            | "first_name"
            | "last_name"
            | "middle_name"
            | "email"
            | "section"
            | "password"
            | "password_confirmation";
        label: string;
        type?: string;
        autoComplete?: string;
        optional?: boolean;
    }> = [
        { key: "student_number", label: "Student ID number" },
        { key: "first_name", label: "First name", autoComplete: "given-name" },
        { key: "last_name", label: "Last name", autoComplete: "family-name" },
        {
            key: "middle_name",
            label: "Middle name (optional)",
            autoComplete: "additional-name",
            optional: true,
        },
        {
            key: "email",
            label: "Email address",
            type: "email",
            autoComplete: "email",
        },
        { key: "section", label: "Section" },
        {
            key: "password",
            label: "Password",
            type: "password",
            autoComplete: "new-password",
        },
        {
            key: "password_confirmation",
            label: "Confirm password",
            type: "password",
            autoComplete: "new-password",
        },
    ];
    return (
        <RegistrationLayout
            title="Create student account"
            description="Verify your email, then wait for your college administrator to approve your registration."
        >
            <form
                className="mt-8 grid gap-5 sm:grid-cols-2"
                onSubmit={(event) => {
                    event.preventDefault();
                    form.post("/register", {
                        onFinish: () =>
                            form.reset("password", "password_confirmation"),
                    });
                }}
            >
                {fields.map((field) => (
                    <Field
                        key={field.key}
                        id={field.key}
                        label={field.label}
                        error={form.errors[field.key]}
                    >
                        <Input
                            id={field.key}
                            name={field.key}
                            type={field.type || "text"}
                            autoComplete={field.autoComplete || "off"}
                            required={!field.optional}
                            maxLength={
                                field.type === "password"
                                    ? 255
                                    : field.key === "email"
                                      ? 255
                                      : field.key === "student_number"
                                        ? 50
                                        : field.key === "section"
                                          ? 30
                                          : 80
                            }
                            minLength={
                                field.type === "password" ? 12 : undefined
                            }
                            value={form.data[field.key]}
                            aria-invalid={!!form.errors[field.key] || undefined}
                            onChange={(event) =>
                                form.setData(field.key, event.target.value)
                            }
                        />
                    </Field>
                ))}
                <Field
                    id="year_level"
                    label="Year level"
                    error={form.errors.year_level}
                >
                    <NativeSelect
                        id="year_level"
                        required
                        value={form.data.year_level}
                        onChange={(event) =>
                            form.setData("year_level", event.target.value)
                        }
                    >
                        <NativeSelectOption value="">
                            Select year
                        </NativeSelectOption>
                        {[1, 2, 3, 4, 5, 6].map((year) => (
                            <NativeSelectOption key={year} value={year}>
                                Year {year}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                </Field>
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
                <p className="text-sm text-muted-foreground sm:col-span-2">
                    Use at least 12 characters, uppercase and lowercase letters,
                    and a number. Your student ID, name, year and section will
                    be checked by the college.
                </p>
                <Button
                    type="submit"
                    disabled={form.processing}
                    className="sm:col-span-2"
                >
                    {form.processing
                        ? "Sending code…"
                        : "Send verification code"}
                </Button>
            </form>
            <p className="mt-6 text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link
                    href="/login"
                    className="font-medium text-ccs-green-deep underline"
                >
                    Sign in
                </Link>
            </p>
        </RegistrationLayout>
    );
}
