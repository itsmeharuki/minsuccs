import { useEffect, useRef, useState } from "react";
import {
    GraduationCap,
    Presentation,
    Trophy,
    type LucideIcon,
} from "lucide-react";

/** Owner-supplied figures (2026-10-19). Edit here when they change. */
const stats: { value: number; label: string; icon: LucideIcon }[] = [
    { value: 302, label: "Staff", icon: Presentation },
    { value: 10531, label: "Students", icon: GraduationCap },
    { value: 3, label: "Years", icon: Trophy },
];
const photo = "/assets/images/optimized/campus";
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
}: (typeof stats)[number] & { start: boolean }) {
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
    return (
        <section
            ref={ref}
            aria-label="University at a glance"
            className="relative isolate overflow-hidden"
        >
            <picture>
                <source
                    type="image/avif"
                    srcSet={`${photo}-768.avif 768w, ${photo}-1280.avif 1280w, ${photo}-1920.avif 1920w`}
                    sizes="100vw"
                />
                <img
                    src={`${photo}-1280.webp`}
                    srcSet={`${photo}-768.webp 768w, ${photo}-1280.webp 1280w, ${photo}-1920.webp 1920w`}
                    sizes="100vw"
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 -z-20 size-full object-cover"
                />
            </picture>
            <div className="absolute inset-0 -z-10 bg-ccs-green-deep/80" />
            <div className="container-page grid gap-8 py-14 sm:grid-cols-3 sm:py-16">
                {stats.map((stat) => (
                    <div key={stat.label} className="sm:flex sm:justify-center">
                        <Stat {...stat} start={visible} />
                    </div>
                ))}
            </div>
        </section>
    );
}
