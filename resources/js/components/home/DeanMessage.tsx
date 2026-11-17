import { usePage } from "@inertiajs/react";
import type { Shared } from "@/types";

export default function DeanMessage() {
    const { dean } = usePage<Shared>().props.site;
    if (!dean.enabled || !dean.message) return null;
    return (
        <section
            aria-labelledby="dean-message"
            className="container-page grid items-start gap-8 pb-16 sm:pb-20 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14"
        >
            <figure className="mx-auto w-full max-w-sm">
                {dean.photo && (
                    <img
                        src={dean.photo.url}
                        alt={dean.photo.alt}
                        width={dean.photo.width ?? 800}
                        height={dean.photo.height ?? 895}
                        loading="lazy"
                        decoding="async"
                        className="mx-auto block h-auto w-full rounded-t-lg"
                    />
                )}
                <figcaption className="rounded-b-lg bg-ccs-yellow px-4 py-4 text-center">
                    <strong className="block text-lg font-semibold">
                        {dean.name}
                    </strong>
                    <span className="text-sm">{dean.position}</span>
                </figcaption>
            </figure>
            <div className="md:pt-6">
                <h2
                    id="dean-message"
                    className="text-2xl font-semibold sm:text-3xl"
                >
                    {dean.heading}
                </h2>
                <div className="prose-plain mt-5 whitespace-pre-line text-[1.05rem] leading-relaxed">
                    {dean.message}
                </div>
            </div>
        </section>
    );
}
