import { Head, Link } from "@inertiajs/react";
import { ArrowLeft } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
export default function Error({ status }: { status: number }) {
    return (
        <>
            <Head
                title={status === 403 ? "Access restricted" : "Page not found"}
            />
            <div className="ccs-band" />
            <main className="container-page flex min-h-[calc(100dvh-4px)] flex-col py-6">
                <Brand />
                <div className="my-auto max-w-lg py-16">
                    <p className="font-display text-6xl font-semibold text-ccs-green">
                        {status}
                    </p>
                    <h1 className="mt-4 text-3xl font-semibold">
                        {status === 403
                            ? "This page requires permission."
                            : "We couldn’t find that page."}
                    </h1>
                    <p className="mt-3 text-muted-foreground">
                        {status === 403
                            ? "Sign in with an account authorized to access this area."
                            : "The link may have changed, or the content is not available."}
                    </p>
                    <Button asChild variant="green" className="mt-8">
                        <Link href="/">
                            <ArrowLeft />
                            Back to college website
                        </Link>
                    </Button>
                </div>
            </main>
        </>
    );
}
