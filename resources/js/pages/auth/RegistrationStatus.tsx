import { Link } from "@inertiajs/react";
import RegistrationLayout from "@/layouts/RegistrationLayout";
import { Button } from "@/components/ui/button";

export default function RegistrationStatus({ status }: { status: string }) {
    const approved = status === "approved";
    const pending = status === "pending";
    return (
        <RegistrationLayout
            title={
                approved
                    ? "Registration approved"
                    : pending
                      ? "Waiting for approval"
                      : status === "rejected"
                        ? "Registration not approved"
                        : "Registration unavailable"
            }
            description={
                approved
                    ? "Your email and student registration have been confirmed. You can now sign in."
                    : pending
                      ? "Your email is verified. A college administrator must approve your student details before you can sign in."
                      : "Contact your college administrator for assistance with your registration."
            }
        >
            <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild>
                    <Link href={approved ? "/login" : "/register/verify"}>
                        {approved ? "Sign in" : "Check status"}
                    </Link>
                </Button>
                <Button asChild variant="outline">
                    <Link href="/">College website</Link>
                </Button>
            </div>
        </RegistrationLayout>
    );
}
