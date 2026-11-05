import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { FeaturedVideo as Video } from "@/types";
import {
    loadFacebookVideoSdk,
    type FacebookVideoEvent,
} from "@/lib/facebook-video";

export default function FeaturedVideo({ video }: { video: Video | null }) {
    const container = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [fallback, setFallback] = useState(false);
    const playerId = `ccs-video-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}-${width}`;
    useLayoutEffect(() => {
        if (!container.current || !video) return;
        // Size once: resizing the iframe must not restart playback.
        setWidth(Math.round(container.current.getBoundingClientRect().width));
        setFallback(false);
    }, [video?.url]);

    useEffect(() => {
        const root = container.current;
        if (!root || !video || !width) return;
        let disposed = false;
        let unsubscribe: (() => void) | undefined;
        const timeout = window.setTimeout(() => {
            if (!disposed) setFallback(true);
        }, 10000);
        const onReady = (event: FacebookVideoEvent) => {
            if (disposed || event.type !== "video" || event.id !== playerId)
                return;
            window.clearTimeout(timeout);
            const iframe = root.querySelector("iframe");
            iframe?.setAttribute("title", video.title);
            iframe?.setAttribute(
                "allow",
                "autoplay; fullscreen; picture-in-picture; encrypted-media",
            );
            event.instance.mute();
            event.instance.play();
        };
        void loadFacebookVideoSdk()
            .then((facebook) => {
                if (disposed) return;
                facebook.Event.subscribe("xfbml.ready", onReady);
                unsubscribe = () =>
                    facebook.Event.unsubscribe("xfbml.ready", onReady);
                facebook.XFBML.parse(root);
            })
            .catch(() => {
                if (!disposed) setFallback(true);
            });
        return () => {
            disposed = true;
            window.clearTimeout(timeout);
            unsubscribe?.();
        };
    }, [video?.url, video?.title, width, playerId]);

    if (!video) return null;
    return (
        <section
            className="container-page featured-video-section py-10 sm:py-16"
            aria-labelledby="featured-video-title"
        >
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                <h2
                    id="featured-video-title"
                    className="text-[1.625rem] font-semibold sm:text-3xl"
                >
                    {video.title}
                </h2>
            </div>
            <div
                ref={container}
                className="featured-video-player relative aspect-video overflow-hidden rounded-lg border border-ccs-yellow/40 bg-[#18251d]"
            >
                {width > 0 && !fallback && (
                    <div
                        key={`${video.url}:${width}`}
                        id={playerId}
                        className="fb-video"
                        data-href={video.url}
                        data-width={width}
                        data-autoplay="true"
                        data-allowfullscreen="true"
                        data-show-text="false"
                        data-lazy="false"
                    />
                )}
                {width > 0 && fallback && (
                    <iframe
                        key={video.embedUrl}
                        src={`${video.embedUrl}&width=${width}&height=${Math.round((width * 9) / 16)}`}
                        title={video.title}
                        width={width}
                        height={Math.round((width * 9) / 16)}
                        className="absolute inset-0 size-full border-0"
                        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
                        allowFullScreen
                        loading="eager"
                        referrerPolicy="strict-origin-when-cross-origin"
                    />
                )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                Sound is off by default. Turn it on using the player controls.
            </p>
        </section>
    );
}
