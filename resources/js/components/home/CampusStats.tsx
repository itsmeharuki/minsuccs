import { useEffect, useRef, useState } from "react";
import { usePage } from "@inertiajs/react";
import type { Shared } from "@/types";
import {
    GraduationCap,
    Presentation,
    Trophy,
    type LucideIcon,
} from "lucide-react";

const format = (n: number) => n.toLocaleString("en-PH");

function useCountUp(target: number, start: boolean, duration = 1400) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (!start) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setValue(target);
            return;
        }
        let frame = 0;
        const begin = performance.now();
        const tick = (now: number) => {
            const t = Math.min((now - begin) / duration, 1);
            setValue(Math.round(target * (1 - Math.pow(1 - t, 3))));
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
    icon: Icon,
    start,
}: {
    value: number;
    label: string;
    icon: LucideIcon;
    start: boolean;
}) {
    const current = useCountUp(value, start);
    return (
        <div className="flex items-center gap-4">
            <Icon
                className="size-11 shrink-0 stroke-[1.4] text-white/90 sm:size-12"
                aria-hidden
            />
            <dl className="flex flex-col-reverse">
                <dt className="text-sm font-medium text-white/90 sm:text-base">
                    {label}
                </dt>
                <dd
                    className="text-4xl font-semibold tracking-tight text-ccs-yellow tabular-nums sm:text-5xl"
                    aria-label={format(value)}
                >
                    <span aria-hidden>{format(current)}</span>
                </dd>
            </dl>
        </div>
    );
}

export default function CampusStats() {
    const { statistics, branding } = usePage<Shared>().props.site;
    const stats = statistics.items;
    const icons = [Presentation, GraduationCap, Trophy];
    const ref = useRef<HTMLElement>(null);
    const [visible, setVisible] = useState(false);
    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.35 },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, []);
    if (!statistics.enabled || !stats.length) return null;
    return (
        <section
            ref={ref}
            aria-label={statistics.heading}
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
            <div className="absolute inset-0 -z-10 bg-ccs-green-deep/80" />
            <div className="container-page grid gap-8 py-14 sm:grid-cols-3 sm:py-16">
                {stats.map((stat, index) => (
                    <div key={stat.label} className="sm:flex sm:justify-center">
                        <Stat
                            {...stat}
                            icon={icons[index % icons.length]}
                            start={visible}
                        />
                    </div>
                ))}
            </div>
        </section>
    );
}
