import { Link, useForm } from "@inertiajs/react";
import { ArrowLeft, Save } from "lucide-react";
import PortalLayout from "@/layouts/PortalLayout";
import { Field, PageHeader, Panel } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    NativeSelect,
    NativeSelectOption,
} from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import type { FineStatus } from "@/types";
type FineForm = {
    id: number;
    student_number: string;
    violation: string;
    amount: string;
    issued_on: string;
    status: FineStatus;
    settled_on: string | null;
    reference: string | null;
    notes: string | null;
};
const today = () =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(
        new Date(),
    );
export default function FineEditor({
    students,
    fine,
}: {
    students: { student_number: string; name: string }[];
    fine?: FineForm;
}) {
    const f = useForm({
        student_number: fine?.student_number ?? "",
        violation: fine?.violation ?? "",
        amount: fine?.amount ?? "",
        issued_on: fine?.issued_on ?? today(),
        status: fine?.status ?? ("unpaid" as FineStatus),
        settled_on: fine?.settled_on ?? "",
        reference: fine?.reference ?? "",
        notes: fine?.notes ?? "",
    });
    const settled = f.data.status !== "unpaid";
    const match = students.find(
        (s) => s.student_number === f.data.student_number.trim(),
    );
    const invalid = (key: keyof typeof f.data) =>
        f.errors[key] ? true : undefined;
    return (
        <PortalLayout
            section="fines"
            title={fine ? "Edit fine" : "Record fine"}
        >
            <Link
                className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-ccs-green"
                href="/admin/fines"
            >
                <ArrowLeft className="size-4" />
                Back to fines
            </Link>
            <div className="mb-8">
                <PageHeader
                    title={fine ? "Edit fine" : "Record fine"}
                    text="Fines are visible only to the student they belong to and to administrators."
                />
            </div>
            <form
                className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]"
                onSubmit={(e) => {
                    e.preventDefault();
                    if (fine) f.put(`/admin/fines/${fine.id}`);
                    else f.post("/admin/fines");
                }}
            >
                <Panel title="Fine details">
                    <div className="grid gap-5">
                        <Field
                            id="student_number"
                            label="Student number"
                            error={f.errors.student_number}
                            hint={
                                match
                                    ? `Student: ${match.name}`
                                    : "Type or pick the student's institution-issued number."
                            }
                        >
                            <Input
                                id="student_number"
                                list="student-numbers"
                                required
                                maxLength={64}
                                autoComplete="off"
                                value={f.data.student_number}
                                aria-invalid={invalid("student_number")}
                                onChange={(e) =>
                                    f.setData("student_number", e.target.value)
                                }
                            />
                            <datalist id="student-numbers">
                                {students.map((s) => (
                                    <option
                                        key={s.student_number}
                                        value={s.student_number}
                                    >
                                        {s.name}
                                    </option>
                                ))}
                            </datalist>
                        </Field>
                        <Field
                            id="violation"
                            label="Violation"
                            error={f.errors.violation}
                            hint="For example: Absent from college assembly."
                        >
                            <Input
                                id="violation"
                                required
                                maxLength={160}
                                value={f.data.violation}
                                aria-invalid={invalid("violation")}
                                onChange={(e) =>
                                    f.setData("violation", e.target.value)
                                }
                            />
                        </Field>
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Field
                                id="amount"
                                label="Amount (₱)"
                                error={f.errors.amount}
                            >
                                <Input
                                    id="amount"
                                    type="number"
                                    inputMode="decimal"
                                    min="0.01"
                                    step="0.01"
                                    max="99999999.99"
                                    required
                                    value={f.data.amount}
                                    aria-invalid={invalid("amount")}
                                    onChange={(e) =>
                                        f.setData("amount", e.target.value)
                                    }
                                />
                            </Field>
                            <Field
                                id="issued_on"
                                label="Date issued"
                                error={f.errors.issued_on}
                            >
                                <Input
                                    id="issued_on"
                                    type="date"
                                    required
                                    max={today()}
                                    value={f.data.issued_on}
                                    aria-invalid={invalid("issued_on")}
                                    onChange={(e) =>
                                        f.setData("issued_on", e.target.value)
                                    }
                                />
                            </Field>
                        </div>
                        <Field
                            id="notes"
                            label="Notes (optional)"
                            error={f.errors.notes}
                            hint="Visible to administrators only."
                        >
                            <Textarea
                                id="notes"
                                rows={4}
                                maxLength={2000}
                                value={f.data.notes}
                                aria-invalid={invalid("notes")}
                                onChange={(e) =>
                                    f.setData("notes", e.target.value)
                                }
                            />
                        </Field>
                    </div>
                </Panel>
                <Panel title="Payment" className="lg:sticky lg:top-24">
                    <div className="grid gap-5">
                        <Field
                            id="status"
                            label="Status"
                            error={f.errors.status}
                        >
                            <NativeSelect
                                id="status"
                                value={f.data.status}
                                onChange={(e) =>
                                    f.setData(
                                        "status",
                                        e.target.value as FineStatus,
                                    )
                                }
                            >
                                <NativeSelectOption value="unpaid">
                                    Unpaid
                                </NativeSelectOption>
                                <NativeSelectOption value="paid">
                                    Paid
                                </NativeSelectOption>
                                <NativeSelectOption value="waived">
                                    Waived
                                </NativeSelectOption>
                            </NativeSelect>
                        </Field>
                        {settled && (
                            <>
                                <Field
                                    id="settled_on"
                                    label={
                                        f.data.status === "paid"
                                            ? "Date paid"
                                            : "Date waived"
                                    }
                                    error={f.errors.settled_on}
                                    hint="Leave blank to use today."
                                >
                                    <Input
                                        id="settled_on"
                                        type="date"
                                        max={today()}
                                        value={f.data.settled_on}
                                        aria-invalid={invalid("settled_on")}
                                        onChange={(e) =>
                                            f.setData(
                                                "settled_on",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                                <Field
                                    id="reference"
                                    label={
                                        f.data.status === "paid"
                                            ? "Receipt number (optional)"
                                            : "Approval reference (optional)"
                                    }
                                    error={f.errors.reference}
                                >
                                    <Input
                                        id="reference"
                                        maxLength={64}
                                        value={f.data.reference}
                                        aria-invalid={invalid("reference")}
                                        onChange={(e) =>
                                            f.setData(
                                                "reference",
                                                e.target.value,
                                            )
                                        }
                                    />
                                </Field>
                            </>
                        )}
                        <Button
                            variant="green"
                            size="lg"
                            disabled={f.processing}
                        >
                            <Save />
                            {f.processing ? "Saving…" : "Save fine"}
                        </Button>
                        <p className="text-xs text-muted-foreground">
                            Fines are never deleted. Mark a fine waived to
                            cancel it. Every change is recorded in the audit
                            log.
                        </p>
                    </div>
                </Panel>
            </form>
        </PortalLayout>
    );
}
