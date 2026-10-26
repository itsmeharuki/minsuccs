import { Quote } from "lucide-react";

const photo = "/assets/images/optimized/dean";

/** Owner-supplied name and portrait (2026-10-19). The message is temporary lorem ipsum until CCS provides it. */
const dean = {
    name: "John Edgar S. Anthony",
    title: "Dean, College of Computer Studies",
    message: [
        "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
        "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
        "Curabitur pretium tincidunt lacus. Nulla gravida orci a odio. Nullam varius, turpis et commodo pharetra, est eros bibendum elit, nec luctus magna felis sollicitudin mauris. Integer in mauris eu nibh euismod gravida.",
    ],
};

export default function DeanMessage() {
    return (
        <section
            aria-labelledby="dean-message"
            className="container-page grid items-end gap-10 pb-16 sm:pb-20 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16"
        >
            <figure className="mx-auto w-full max-w-xs sm:max-w-sm md:max-w-none">
                <img
                    src={`${photo}-480.webp`}
                    srcSet={`${photo}-480.webp 480w, ${photo}-800.webp 800w`}
                    sizes="(min-width: 768px) 40vw, 384px"
                    alt={`${dean.name}, ${dean.title}`}
                    width="800"
                    height="895"
                    loading="lazy"
                    decoding="async"
                    className="mx-auto block h-auto w-full"
                />
                <figcaption className="bg-ccs-yellow px-4 py-3 text-center">
                    <strong className="block text-lg font-bold tracking-tight uppercase">
                        {dean.name}
                    </strong>
                    <span className="text-sm font-semibold">{dean.title}</span>
                </figcaption>
            </figure>
            <div className="md:pb-10">
                <Quote
                    className="size-14 rotate-180 fill-ccs-yellow text-ccs-yellow sm:size-16"
                    aria-hidden
                />
                <h2 id="dean-message" className="sr-only">
                    Message from the dean
                </h2>
                <div className="mt-4 max-w-2xl space-y-5 text-[1.05rem] leading-relaxed text-foreground/85">
                    {dean.message.map((paragraph, i) => (
                        <p key={i}>{paragraph}</p>
                    ))}
                </div>
            </div>
        </section>
    );
}
