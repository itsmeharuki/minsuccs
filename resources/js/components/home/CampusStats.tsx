import { useEffect, useRef, useState } from "react";
import { usePage } from "@inertiajs/react";
import type { Shared } from "@/types";
const format = (n: number) => n.toLocaleString("en-PH");

function useCountUp(target: number, start: boolean) {
    const [value, setValue] = useState(0);
    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setValue(target);
            return;
        }
        setValue(0);
        if (!start || target === 0) return;
        // Each number remains readable for 300ms, including the initial zero.
        const steps = Math.min(target, 10);
        let step = 0;
        const timer = window.setInterval(() => {
            step += 1;
            setValue(
                step === steps ? target : Math.floor((target * step) / steps),
            );
            if (step >= steps) window.clearInterval(timer);
        }, 300);
        return () => window.clearInterval(timer);
    }, [start, target]);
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
                    <span
                        key={current}
                        className="campus-stat-number"
                        aria-hidden
                    >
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
        let frame = 0;
        const measure = () => {
            frame = 0;
            if (document.body.hasAttribute("data-page-loading")) {
                setVisible(false);
                return;
            }
            const rect = node.getBoundingClientRect();
            const overlap =
                Math.min(rect.bottom, window.innerHeight - 32) -
                Math.max(rect.top, 80);
            setVisible(overlap >= Math.min(80, rect.height * 0.3));
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(measure);
        };
        // Capture also covers scrolling inside a page container, plus browser back restoration.
        window.addEventListener("scroll", schedule, {
            passive: true,
            capture: true,
        });
        window.addEventListener("resize", schedule);
        window.addEventListener("pageshow", schedule);
        window.addEventListener("ccs:content-visible", schedule);
        window.addEventListener("ccs:page-loading", schedule);
        const resize = new ResizeObserver(schedule);
        resize.observe(node);
        schedule();
        return () => {
            cancelAnimationFrame(frame);
            resize.disconnect();
            window.removeEventListener("scroll", schedule, true);
            window.removeEventListener("resize", schedule);
            window.removeEventListener("pageshow", schedule);
            window.removeEventListener("ccs:content-visible", schedule);
            window.removeEventListener("ccs:page-loading", schedule);
        };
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
