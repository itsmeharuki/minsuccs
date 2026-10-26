import { Link } from "@inertiajs/react";
import { cn } from "@/lib/utils";

const optimized = "/assets/images/optimized";

/** Supplied logos, shown intact via resized WebP copies of the originals. */
export function CcsLogo({
    className,
    size = 128,
}: {
    className?: string;
    size?: number;
}) {
    return (
        <img
            className={cn("brand-emblem", className)}
            src={`${optimized}/ccs-logo-${size >= 256 ? 256 : 128}.webp`}
            srcSet={`${optimized}/ccs-logo-128.webp 128w, ${optimized}/ccs-logo-256.webp 256w, ${optimized}/ccs-logo-512.webp 512w`}
            sizes={`${size}px`}
            alt="MinSU Information Technology department logo"
            width="1080"
            height="1080"
            decoding="async"
        />
    );
}

export function SchoolSeal({
    className,
    size = 128,
}: {
    className?: string;
    size?: number;
}) {
    return (
        <img
            className={cn("brand-emblem", className)}
            src={`${optimized}/school-seal-${size >= 256 ? 256 : 128}.webp`}
            srcSet={`${optimized}/school-seal-128.webp 128w, ${optimized}/school-seal-256.webp 256w, ${optimized}/school-seal-512.webp 512w`}
            sizes={`${size}px`}
            alt="Mindoro State University seal"
            width="734"
            height="734"
            decoding="async"
        />
    );
}

export function Brand({
    compact = false,
    className,
}: {
    compact?: boolean;
    className?: string;
}) {
    return (
        <Link
            href="/"
            className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-md",
                className,
            )}
            aria-label="MinSU CCS home"
        >
            <span className="flex shrink-0 items-center gap-1.5">
                <CcsLogo className="size-10" size={40} />
                <SchoolSeal className="size-8" size={32} />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[0.7rem] text-muted-foreground sm:overflow-visible sm:text-xs sm:whitespace-normal">
                    {compact ? (
                        "MinSU – Main Campus"
                    ) : (
                        <>
                            <span className="sm:hidden">
                                MinSU – Main Campus
                            </span>
                            <span className="hidden sm:inline">
                                Mindoro State University – Main Campus
                            </span>
                        </>
                    )}
                </span>
                <strong className="truncate font-display text-[0.95rem] font-semibold text-ccs-green-deep">
                    {compact ? (
                        "CCS"
                    ) : (
                        <>
                            <span className="sm:hidden">CCS</span>
                            <span className="hidden sm:inline">
                                College of Computer Studies
                            </span>
                        </>
                    )}
                </strong>
            </span>
        </Link>
    );
}
