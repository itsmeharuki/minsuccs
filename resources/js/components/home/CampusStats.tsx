import { useEffect, useRef, useState } from "react";
import { usePage } from "@inertiajs/react";
import type { Shared } from "@/types";
const format = (n: number) => n.toLocaleString("en-PH");

function useCountUp(target: number, start: boolean, duration = 1800) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setValue(target);
            return;
        }
        setValue(0);
        if (!start) return;
        let frame = 0;
        // Hold zero briefly so it is visible even when scrolling quickly.
        const begin = performance.now() + 160;
        const tick = (now: number) => {
            const t = Math.max(0, Math.min((now - begin) / duration, 1));
            // Floor keeps small figures (e.g. 3 years) counting until the end.
            setValue(
                t === 1
                    ? target
                    : Math.floor(target * (1 - Math.pow(1 - t, 2))),
            );
            if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(frame);
    }, [start, target, duration]);
    return value;
}

function Stat({
    value,
    label,
    start,
}: {
    value: number;
    label: string;
    start: boolean;
}) {
    const current = useCountUp(value, start);
    return (
        <div className="min-w-0 px-2 text-center sm:px-6" data-campus-stat>
            <dl className="flex flex-col gap-2">
                <dt className="text-xs font-medium tracking-wide text-white/85 sm:text-base">
                    {label}
                </dt>
                <dd
                    className="text-[clamp(1.375rem,6vw,3rem)] leading-none font-semibold tracking-tight text-ccs-yellow tabular-nums sm:text-5xl"
                    aria-label={format(value)}
                >
                    <span className="campus-stat-number" aria-hidden>
                        {format(current)}
                    </span>
                </dd>
            </dl>
        </div>
    );
}

export default function CampusStats() {
    const { statistics, branding } = usePage<Shared>().props.site;
    const stats = statistics.items;
    const ref = useRef<HTMLElement>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.intersectionRatio >= 0.35) setVisible(true);
                else if (!entry.isIntersecting || entry.intersectionRatio === 0)
                    setVisible(false);
            },
            { threshold: [0, 0.35] },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [statistics.enabled, stats.length]);
    if (!statistics.enabled || !stats.length) return null;
    return (
        <section
            ref={ref}
            aria-label={statistics.heading}
            data-counting={visible}
            className="relative isolate overflow-hidden"
        >
            {branding.campusImage && (
                <img
                    src={branding.campusImage.url}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 -z-20 size-full object-cover"
                />
            )}
            <div className="absolute inset-0 -z-10 bg-ccs-green-deep/90" />
            <div className="container-page py-10 sm:py-16">
                <div className="grid grid-cols-3 gap-y-8 [&>div:not(:nth-child(3n+1))]:border-l [&>div]:border-white/20">
                    {stats.map((stat) => (
                        <Stat key={stat.label} {...stat} start={visible} />
                    ))}
                </div>
            </div>
        </section>
    );
}
