import { Link, usePage } from "@inertiajs/react";
import { cn } from "@/lib/utils";
import type { Shared } from "@/types";

export function CcsLogo({
    className,
    size = 128,
}: {
    className?: string;
    size?: number;
}) {
    const { departmentLogo } = usePage<Shared>().props.site.branding;
    return departmentLogo ? (
        <img
            className={cn("brand-emblem", className)}
            src={departmentLogo.url}
            alt={departmentLogo.alt}
            width={size}
            height={size}
            decoding="async"
        />
    ) : null;
}
export function SchoolSeal({
    className,
    size = 128,
}: {
    className?: string;
    size?: number;
}) {
    const { schoolLogo } = usePage<Shared>().props.site.branding;
    return schoolLogo ? (
        <img
            className={cn("brand-emblem", className)}
            src={schoolLogo.url}
            alt={schoolLogo.alt}
            width={size}
            height={size}
            decoding="async"
        />
    ) : null;
}
export function Brand({
    compact = false,
    className,
}: {
    compact?: boolean;
    className?: string;
}) {
    const b = usePage<Shared>().props.site.branding;
    return (
        <Link
            href="/"
            className={cn(
                "flex min-w-0 items-center gap-2.5 rounded-md",
                className,
            )}
            aria-label={`${b.collegeShort} home`}
        >
            <span className="flex shrink-0 items-center gap-1.5">
                <CcsLogo className="brand-department-logo size-10" size={40} />
                <SchoolSeal className="brand-school-seal size-8" size={32} />
            </span>
            <span className="flex min-w-0 flex-col leading-tight">
                <span className="truncate text-[0.7rem] text-muted-foreground sm:overflow-visible sm:text-xs sm:whitespace-normal">
                    {compact ? (
                        b.universityShort
                    ) : (
                        <>
                            <span className="sm:hidden">
                                {b.universityShort}
                            </span>
                            <span className="hidden sm:inline">
                                {b.universityName}
                            </span>
                        </>
                    )}
                </span>
                <strong className="truncate font-display text-[0.95rem] font-semibold text-ccs-green-deep">
                    {compact ? (
                        b.collegeShort
                    ) : (
                        <>
                            <span className="sm:hidden">{b.collegeShort}</span>
                            <span className="hidden sm:inline">
                                {b.collegeName}
                            </span>
                        </>
                    )}
                </strong>
            </span>
        </Link>
    );
}
