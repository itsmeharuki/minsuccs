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
    function revealReadyContent() {
        requestAnimationFrame(() => {
            for (const el of observed) {
                const rect = el.getBoundingClientRect();
                if (rect.bottom > 0 && rect.top < innerHeight - 64) reveal(el);
            }
        });
    }
    const observer = new IntersectionObserver(
        (entries) => {
            for (const entry of entries) {
                if (entry.isIntersecting) reveal(entry.target);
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
        const main =
            document.querySelector("#app") ||
            [...document.querySelectorAll("main")].find(
                (node) => !node.closest(".ccs-page-skeleton"),
            );
        if (!main?.querySelector("main") && main?.id === "app") return;
        const host = document.querySelector(".ccs-page-skeleton");
        if (!main || !host) return;
        const rect = main.getBoundingClientRect();
        let clone = main.cloneNode(true);
        const originals = [main, ...main.querySelectorAll("*")];
        const copies = [clone, ...clone.querySelectorAll("*")];
        originals.forEach((source, index) => {
            let copy = copies[index];
            if (!copy) return;
            if (
                source.matches(
                    "main,header,footer,nav,section,article,h1,h2,h3,h4,h5,h6",
                )
            ) {
                const neutral = document.createElement("div");
                for (const attr of [...copy.attributes])
                    neutral.setAttribute(attr.name, attr.value);
                const style = getComputedStyle(source);
                for (const key of [
                    "fontFamily",
                    "fontSize",
                    "fontWeight",
                    "lineHeight",
                    "letterSpacing",
                    "marginTop",
                    "marginBottom",
                    "display",
                ])
                    neutral.style[key] = style[key];
                neutral.append(...copy.childNodes);
                copy.replaceWith(neutral);
                copy = neutral;
                copies[index] = copy;
                if (index === 0) clone = copy;
            }
            copy.classList.remove("campus-stat-number");
            for (const attr of [...copy.attributes]) {
                if (
                    attr.name === "id" ||
                    attr.name.startsWith("on") ||
                    attr.name.startsWith("data-") ||
                    attr.name === "href"
                )
                    copy.removeAttribute(attr.name);
            }
            if (source.matches("script, style, iframe, video, audio")) {
                copy.remove();
                return;
            }
            const box = source.getBoundingClientRect();
            if (source.matches("img, svg, input, select, textarea")) {
                const block = document.createElement("span");
                block.className = "ccs-real-skeleton";
                Object.assign(block.style, {
                    display: "inline-block",
                    width: `${box.width}px`,
                    height: `${box.height}px`,
                    maxWidth: "100%",
                });
                copy.replaceWith(block);
                return;
            }
            const sourceNodes = [...source.childNodes];
            const copyNodes = [...copy.childNodes];
            sourceNodes.forEach((text, position) => {
                if (
                    text.nodeType !== Node.TEXT_NODE ||
                    !text.textContent.trim()
                )
                    return;
                const range = document.createRange();
                range.selectNodeContents(text);
                const textRect = range.getBoundingClientRect();
                const line = document.createElement("span");
                line.className = "ccs-real-skeleton";
                Object.assign(line.style, {
                    display: "inline-block",
                    width: `${textRect.width}px`,
                    height: `${textRect.height}px`,
                    maxWidth: "100%",
                    verticalAlign: "middle",
                });
                copyNodes[position]?.replaceWith(line);
            });
        });
        clone.setAttribute("aria-hidden", "true");
        clone.setAttribute("inert", "");
        Object.assign(clone.style, {
            position: "absolute",
            top: `${rect.top}px`,
            left: `${rect.left}px`,
            width: `${rect.width}px`,
            margin: "0",
        });
        host.replaceChildren(clone);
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
            captureSkeleton();
        }
        document.body.toggleAttribute("data-page-loading", on);
        if (!on)
            document.querySelector(".ccs-page-skeleton")?.replaceChildren();
        realMain()?.setAttribute("aria-busy", String(on));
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
