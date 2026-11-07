import { useForm } from "@inertiajs/react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import StudentConfirmation from "@/components/student/StudentConfirmation";
import { NativeSelect } from "@/components/ui/native-select";
import { Button } from "@/components/ui/button";

export type ProfileEdit = {
    first_name: string | null;
    middle_name: string | null;
    last_name: string | null;
    year_level: number | null;
    section: string | null;
};
export default function StudentProfileForm({
    profile,
}: {
    profile: ProfileEdit;
}) {
    const [confirmationOpen, setConfirmationOpen] = useState(false);
    const form = useForm({
        first_name: profile.first_name ?? "",
        middle_name: profile.middle_name ?? "",
        last_name: profile.last_name ?? "",
        year_level: profile.year_level?.toString() ?? "",
        section: profile.section ?? "",
    });
    return (
        <section
            className="student-information-panel student-profile-edit"
            id="edit-profile"
            aria-labelledby="edit-profile-title"
        >
            <h2 id="edit-profile-title">Update profile</h2>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    if (!form.processing && form.isDirty)
                        setConfirmationOpen(true);
                }}
            >
                <div className="student-profile-form-grid">
                    {(
                        [
                            ["first_name", "First name"],
                            ["middle_name", "Middle name (optional)"],
                            ["last_name", "Last name"],
                        ] as const
                    ).map(([key, label]) => (
                        <div key={key}>
                            <label htmlFor={`profile-${key}`}>{label}</label>
                            <Input
                                id={`profile-${key}`}
                                value={form.data[key]}
                                maxLength={80}
                                required={key !== "middle_name"}
                                autoComplete={
                                    key === "first_name"
                                        ? "given-name"
                                        : key === "last_name"
                                          ? "family-name"
                                          : "additional-name"
                                }
                                onChange={(event) =>
                                    form.setData(key, event.target.value)
                                }
                                aria-invalid={!!form.errors[key]}
                                aria-describedby={
                                    form.errors[key]
                                        ? `error-${key}`
                                        : undefined
                                }
                            />
                            {form.errors[key] && (
                                <p
                                    id={`error-${key}`}
                                    role="alert"
                                    className="text-sm text-destructive"
                                >
                                    {form.errors[key]}
                                </p>
                            )}
                        </div>
                    ))}
                    <div>
                        <label htmlFor="profile-year_level">Year level</label>
                        <NativeSelect
                            id="profile-year_level"
                            value={form.data.year_level}
                            required
                            onChange={(event) =>
                                form.setData("year_level", event.target.value)
                            }
                            aria-invalid={!!form.errors.year_level}
                            aria-describedby={
                                form.errors.year_level
                                    ? "error-year_level"
                                    : undefined
                            }
                        >
                            <option value="">Select year level</option>
                            <option value="1">First Year</option>
                            <option value="2">Second Year</option>
                            <option value="3">Third Year</option>
                            <option value="4">Fourth Year</option>
                        </NativeSelect>
                        {form.errors.year_level && (
                            <p
                                id="error-year_level"
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {form.errors.year_level}
                            </p>
                        )}
                    </div>
                    <div>
                        <label htmlFor="profile-section">Section</label>
                        <Input
                            id="profile-section"
                            value={form.data.section}
                            maxLength={30}
                            required
                            onChange={(event) =>
                                form.setData("section", event.target.value)
                            }
                            aria-invalid={!!form.errors.section}
                            aria-describedby={
                                form.errors.section
                                    ? "error-section"
                                    : undefined
                            }
                        />
                        {form.errors.section && (
                            <p
                                id="error-section"
                                role="alert"
                                className="text-sm text-destructive"
                            >
                                {form.errors.section}
                            </p>
                        )}
                    </div>
                </div>
                <div className="student-profile-form-actions">
                    <Button
                        type="submit"
                        disabled={form.processing || !form.isDirty}
                    >
                        {form.processing ? "Saving…" : "Save changes"}
                    </Button>
                    {form.isDirty && (
                        <Button
                            type="button"
                            variant="outline"
                            disabled={form.processing}
                            onClick={() => form.reset()}
                        >
                            Cancel
                        </Button>
                    )}
                    {form.recentlySuccessful && (
                        <p role="status">Changes saved.</p>
                    )}
                </div>
            </form>
            <StudentConfirmation
                open={confirmationOpen}
                onOpenChange={setConfirmationOpen}
                title="Save your profile changes?"
                description="Your updated name, year level and section will appear in your student profile."
                action="Confirm save"
                busy={form.processing}
                onConfirm={() => {
                    if (form.processing || !form.isDirty) return;
                    form.put("/student/profile", {
                        preserveScroll: true,
                        onSuccess: () => form.setDefaults(),
                    });
                }}
            />
        </section>
    );
}
