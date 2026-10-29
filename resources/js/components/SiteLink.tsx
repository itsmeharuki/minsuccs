import { Link } from "@inertiajs/react";

export default function SiteLink({
    href,
    children,
    ...props
}: Pick<
    React.AnchorHTMLAttributes<HTMLAnchorElement>,
    "className" | "aria-current" | "target" | "rel"
> & { href: string; children: React.ReactNode; onClick?: () => void }) {
    return href.startsWith("/") ? (
        <Link href={href} {...props}>
            {children}
        </Link>
    ) : (
        <a href={href} {...props}>
            {children}
        </a>
    );
}
