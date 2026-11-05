import { Link, router } from "@inertiajs/react";
import { flushSync } from "react-dom";
import type { ReactNode } from "react";

let activeTransition: ViewTransition | undefined;

export default function AuthLink({
    href,
    children,
    className,
}: {
    href: "/login" | "/register";
    children: ReactNode;
    className?: string;
}) {
    return (
        <Link
            href={href}
            className={className}
            onClick={(event) => {
                if (
                    event.button !== 0 ||
                    event.metaKey ||
                    event.ctrlKey ||
                    event.shiftKey ||
                    event.altKey ||
                    !document.startViewTransition ||
                    matchMedia("(prefers-reduced-motion: reduce)").matches
                )
                    return;

                event.preventDefault();
                activeTransition?.skipTransition();
                const transition = document.startViewTransition(
                    () =>
                        new Promise<void>((resolve) => {
                            router.visit(href, {
                                onFinish: () => {
                                    // View transitions pause rendering frames until this update resolves.
                                    flushSync(() => {});
                                    resolve();
                                },
                            });
                        }),
                );
                activeTransition = transition;
                void transition.ready.catch(() => {});
                void transition.finished
                    .catch(() => {})
                    .finally(() => {
                        if (activeTransition !== transition) return;
                        activeTransition = undefined;
                        document
                            .querySelector<HTMLElement>(".auth-form-heading h1")
                            ?.focus({ preventScroll: true });
                    });
            }}
        >
            {children}
        </Link>
    );
}
