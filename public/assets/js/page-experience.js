(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const selector =
        "main section:not(.home-hero):not(.college-updates):not([data-counting]), main > div, main article, main .prose-plain, main .grid > a, main .grid > div, main .divide-y > li, main [data-scroll-reveal], footer > div:not(.ccs-band)";
    const known = new WeakSet();
    const observed = new Set();
    let bootPending = true;
    let settling = false;
    let generation = 0;
    let assetAbort;
    const animations = new WeakMap();
    function reveal(el) {
        if (el.dataset.scrollState === "visible") return;
        if (document.body.hasAttribute("data-page-loading")) {
            el.dataset.scrollState = "pending";
            return;
        }
        el.dataset.scrollState = "visible";
        // Animate the content blocks rather than a second moving parent around them.
        if (
            reduced.matches ||
            el.contains(document.activeElement) ||
            el.querySelector(selector)
        )
            return;
        const siblings = [...(el.parentElement?.children || [])].filter(
            (node) => node.matches(selector),
        );
        const stagger =
            siblings.length > 1 ? Math.min(siblings.indexOf(el), 3) * 65 : 0;
        animations.get(el)?.cancel();
        animations.set(
            el,
            el.animate(
                [
                    {
                        opacity: 0.15,
                        transform: `translateY(${innerWidth < 640 ? 18 : 26}px)`,
                        filter: "blur(2px)",
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0)",
                        filter: "blur(0)",
                    },
                ],
                {
                    duration: 620,
                    delay: Math.max(0, stagger),
                    easing: "cubic-bezier(.22,1,.36,1)",
                    fill: "backwards",
                },
            ),
        );
    }
    let motionFrame = 0;
    function measureMotion() {
        motionFrame = 0;
        if (document.body.hasAttribute("data-page-loading")) return;
        for (const el of observed) {
            if (!el.isConnected) continue;
            const rect = el.getBoundingClientRect();
            if (rect.bottom < 48 || rect.top > innerHeight + 32) {
                el.dataset.scrollState = "outside";
                animations.get(el)?.cancel();
            } else if (rect.bottom > 96 && rect.top < innerHeight - 96)
                reveal(el);
        }
    }
    function revealReadyContent() {
        if (!motionFrame) motionFrame = requestAnimationFrame(measureMotion);
    }
    window.addEventListener("scroll", revealReadyContent, {
        passive: true,
        capture: true,
    });
    window.addEventListener("resize", revealReadyContent);
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) revealReadyContent();
                else {
                    entry.target.dataset.scrollState = "outside";
                    animations.get(entry.target)?.cancel();
                }
            }
        },
        { threshold: 0, rootMargin: "0px 0px -64px 0px" },
    );
    function scan(root) {
        if (!(root instanceof Element || root instanceof Document)) return;
        const nodes = [...root.querySelectorAll(selector)];
        if (root instanceof Element && root.matches(selector))
            nodes.unshift(root);
        for (const el of nodes) {
            if (
                known.has(el) ||
                el.closest('[role="dialog"], .ccs-page-skeleton')
            )
                continue;
            known.add(el);
            observed.add(el);
            observer.observe(el);
        }
    }
    function captureSkeleton() {
        const source = document.querySelector("#app") || realMain();
        const host = document.querySelector(".ccs-page-skeleton");
        if (
            !source ||
            !host ||
            (source.id === "app" && !source.querySelector("main"))
        )
            return;
        // Draw only measured placeholder geometry. No original backgrounds,
        // gradients, buttons, text or interactive DOM is copied into the overlay.
        const fragment = document.createDocumentFragment();
        const handled = new WeakSet();
        const insideHandled = (node) => {
            for (
                let parent = node.parentElement;
                parent && source.contains(parent);
                parent = parent.parentElement
            ) {
                if (handled.has(parent)) return true;
            }
            return false;
        };
        function rectangle(box, kind, radius = 4) {
            if (
                box.width <= 0 ||
                box.height <= 0 ||
                box.bottom < 0 ||
                box.top > innerHeight ||
                box.right < 0 ||
                box.left > innerWidth
            )
                return;
            const block = document.createElement("span");
            block.className =
                kind === "outline"
                    ? "ccs-skeleton-outline"
                    : "ccs-real-skeleton";
            block.dataset.skeletonKind = kind;
            Object.assign(block.style, {
                position: "absolute",
                left: `${box.left}px`,
                top: `${box.top}px`,
                width: `${box.width}px`,
                height: `${box.height}px`,
                borderRadius: `${radius}px`,
            });
            fragment.append(block);
        }
        for (const node of source.querySelectorAll("*")) {
            if (
                node.closest("script,style,noscript,template") ||
                insideHandled(node)
            )
                continue;
            const box = node.getBoundingClientRect();
            if (!box.width || !box.height) continue;
            const style = getComputedStyle(node);
            if (style.visibility === "hidden" || style.display === "none")
                continue;
            const control =
                node.matches(
                    'button,input,textarea,select,[role="button"],[role="checkbox"],a[data-slot="button"]',
                ) ||
                (node.matches("a") &&
                    style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
                    style.backgroundColor !== "transparent");
            if (control) {
                rectangle(
                    box,
                    "control",
                    Math.min(parseFloat(style.borderRadius) || 6, 12),
                );
                handled.add(node);
            } else if (node.matches("img,svg,canvas,iframe,video")) {
                const decorativePhoto =
                    node.matches("img") &&
                    node.alt === "" &&
                    style.position === "absolute";
                if (!decorativePhoto)
                    rectangle(
                        box,
                        "media",
                        Math.min(
                            parseFloat(style.borderRadius) || 4,
                            box.height / 2,
                        ),
                    );
                handled.add(node);
            } else if (
                parseFloat(style.borderTopWidth) > 0 &&
                box.width > 100 &&
                box.height > 60
            ) {
                rectangle(
                    box,
                    "outline",
                    Math.min(parseFloat(style.borderRadius) || 0, 16),
                );
            }
        }
        const walker = document.createTreeWalker(source, NodeFilter.SHOW_TEXT);
        while (walker.nextNode()) {
            const text = walker.currentNode;
            const parent = text.parentElement;
            if (
                !text.textContent.trim() ||
                !parent ||
                handled.has(parent) ||
                insideHandled(parent) ||
                parent.closest("script,style,noscript,template,svg")
            )
                continue;
            const style = getComputedStyle(parent);
            if (style.visibility === "hidden" || style.display === "none")
                continue;
            const range = document.createRange();
            range.selectNodeContents(text);
            for (const box of range.getClientRects()) {
                const height = Math.max(4, box.height * 0.68);
                rectangle(
                    {
                        left: box.left,
                        top: box.top + (box.height - height) / 2,
                        right: box.right,
                        bottom: box.bottom,
                        width: box.width,
                        height,
                    },
                    "text",
                );
            }
        }
        const surface = document.createElement("div");
        surface.setAttribute("aria-hidden", "true");
        surface.setAttribute("inert", "");
        surface.append(fragment);
        host.replaceChildren(surface);
        host.dataset.skeletonSource = "rendered-components";
    }
    function realMain() {
        return [...document.querySelectorAll("main")].find(
            (node) => !node.closest(".ccs-page-skeleton"),
        );
    }
    function loading(on) {
        if (on) {
            generation += 1;
            settling = false;
            assetAbort?.abort();
            for (const el of observed) {
                animations.get(el)?.cancel();
                el.dataset.scrollState = "pending";
            }
            captureSkeleton();
        }
        document.body.toggleAttribute("data-page-loading", on);
        if (!on)
            document.querySelector(".ccs-page-skeleton")?.replaceChildren();
        realMain()?.setAttribute("aria-busy", String(on));
        if (!on) window.dispatchEvent(new Event("ccs:content-visible"));
    }
    function ready() {
        for (const el of observed) {
            if (!el.isConnected) {
                observer.unobserve(el);
                observed.delete(el);
            }
        }
        if (settling) return;
        if (!bootPending && !document.body.hasAttribute("data-page-loading")) {
            scan(document);
            return;
        }
        settling = true;
        const version = generation;
        requestAnimationFrame(() => {
            if (version !== generation) return;
            const main = realMain();
            if (!main) {
                settling = false;
                return;
            }
            captureSkeleton();
            document.body.setAttribute("data-page-loading", "");
            main.setAttribute("aria-busy", "true");
            assetAbort = new AbortController();
            const signal = assetAbort.signal;
            const images = [...main.querySelectorAll("img")].filter((img) => {
                const box = img.getBoundingClientRect();
                return (
                    img.loading !== "lazy" &&
                    !img.complete &&
                    box.bottom > 0 &&
                    box.top < innerHeight
                );
            });
            const waits = images.map(
                (img) =>
                    new Promise((resolve) => {
                        const done = () => {
                            img.removeEventListener("load", done);
                            img.removeEventListener("error", done);
                            signal.removeEventListener("abort", done);
                            resolve();
                        };
                        img.addEventListener("load", done, { once: true });
                        img.addEventListener("error", done, { once: true });
                        signal.addEventListener("abort", done, { once: true });
                        if (img.complete || signal.aborted) done();
                    }),
            );
            if (document.fonts) waits.push(document.fonts.ready);
            Promise.allSettled(waits).then(() => {
                if (version !== generation) return;
                bootPending = false;
                settling = false;
                loading(false);
                scan(document);
                revealReadyContent();
            });
        });
    }
    window.addEventListener("ccs:page-loading", () => loading(true));
    window.addEventListener("ccs:page-ready", ready);
    window.addEventListener("pageshow", (event) => {
        if (event.persisted) ready();
    });
    reduced.addEventListener("change", () => {
        if (reduced.matches) {
            document
                .querySelectorAll("[data-scroll-state]")
                .forEach((el) => animations.get(el)?.cancel());
        }
    });
    document.addEventListener("submit", (event) => {
        const form = event.target;
        if (
            !(form instanceof HTMLFormElement) ||
            form.method.toLowerCase() !== "get" ||
            form.target
        )
            return;
        queueMicrotask(() => {
            if (!event.defaultPrevented) loading(true);
        });
    });
    // Full-document Laravel pages use the same feedback as Inertia navigation.
    document.addEventListener("click", (event) => {
        const a = event.target.closest?.("a[href]");
        if (
            !a ||
            a.target ||
            a.download ||
            a.hasAttribute("data-open-dialog") ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        )
            return;
        const url = new URL(a.href);
        if (
            url.origin !== location.origin ||
            (url.pathname === location.pathname &&
                url.search === location.search)
        )
            return;
        queueMicrotask(() => {
            if (!event.defaultPrevented) loading(true);
        });
    });
    const mutations = new MutationObserver((records) => {
        for (const record of records)
            for (const node of record.addedNodes) scan(node);
        if (bootPending && document.querySelector("#app main")) ready();
    });
    function start() {
        scan(document);
        mutations.observe(document.body, { childList: true, subtree: true });
        if (
            !document.querySelector("#app") ||
            document.querySelector("#app main")
        )
            ready();
    }
    if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", start, { once: true });
    else start();
})();
