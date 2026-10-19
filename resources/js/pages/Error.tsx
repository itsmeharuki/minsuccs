import { Head, Link } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import { Brand } from "../layouts/PublicLayout";
export default function Error({ status }: { status: number }) {
    return (
        <>
            <Head
                title={status === 403 ? "Access restricted" : "Page not found"}
            />
            <main className="error-page">
                <Brand />
                <div>
                    <span className="eyebrow">{status}</span>
                    <h1>
                        {status === 403
                            ? "This page requires permission."
                            : "We couldn’t find that page."}
                    </h1>
                    <p>
                        {status === 403
                            ? "Sign in with an account authorized to access this area."
                            : "The link may have changed, or the content is not available."}
                    </p>
                    <Link className="btn btn-green" href="/">
                        <ArrowLeft size={18} />
                        Back to college website
                    </Link>
                </div>
            </main>
        </>
    );
}
