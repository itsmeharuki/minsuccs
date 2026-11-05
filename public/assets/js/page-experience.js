(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const selector =
        "main section:not(.home-hero):not(.college-updates):not([data-counting]), main > div, main article, main .prose-plain, main .grid > a, main .grid > div, main .divide-y > li, main form, main [role=alert], main [data-scroll-reveal], footer > div:not(.ccs-band)";
    const known = new WeakSet();
    const observed = new Set();
    let bootPending = true;
    let settling = false;
    let generation = 0;
    let assetAbort;
    let pending = false;
    let showTimer;
    const skeletonDelay = 300;
    const animations = new WeakMap();
    function isSurface(el) {
        const style = getComputedStyle(el);
        return (
            parseFloat(style.borderTopLeftRadius) > 0 &&
            [
                style.borderTopWidth,
                style.borderRightWidth,
                style.borderBottomWidth,
                style.borderLeftWidth,
            ].every((width) => parseFloat(width) > 0)
        );
    }
    function hasSurfaceParent(el) {
        for (
            let parent = el.parentElement;
            parent && !parent.matches("main,footer");
            parent = parent.parentElement
        ) {
            if (observed.has(parent) && isSurface(parent)) return true;
        }
        return false;
    }
    function reveal(el) {
        if (el.dataset.scrollState === "visible") return;
        if (document.body.hasAttribute("data-page-loading")) {
            el.dataset.scrollState = "pending";
            return;
        }
        el.dataset.scrollState = "visible";
        // A bordered surface owns its contents so its frame, background and text
        // move together. Unframed layout wrappers still defer to inner blocks.
        if (
            reduced.matches ||
            el.contains(document.activeElement) ||
            hasSurfaceParent(el) ||
            (!isSurface(el) && el.querySelector(selector))
        )
            return;
        const siblings = [...(el.parentElement?.children || [])].filter(
            (node) => node.matches(selector),
        );
        const student = Boolean(el.closest(".student-workspace"));
        const stagger =
            siblings.length > 1 ? Math.min(siblings.indexOf(el), 3) * 65 : 0;
        animations.get(el)?.cancel();
        animations.set(
            el,
            el.animate(
                [
                    {
                        opacity: student ? 0.8 : 0.15,
                        transform: `translateY(${student ? 6 : innerWidth < 640 ? 18 : 26}px)`,
                        filter: student ? "none" : "blur(2px)",
                    },
                    {
                        opacity: 1,
                        transform: "translateY(0)",
                        filter: student ? "none" : "blur(0)",
                    },
                ],
                {
                    duration: student ? 200 : 620,
                    delay: student ? 0 : Math.max(0, stagger),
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
                (el.matches("form") && !isSurface(el)) ||
                el.closest('[role="dialog"], .ccs-page-skeleton, .auth-shell')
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
        clearTimeout(showTimer);
        if (on) {
            generation += 1;
            pending = true;
            settling = false;
            assetAbort?.abort();
            // Keep usable content visible for fast navigation and cached assets.
            showTimer = setTimeout(() => {
                if (!pending) return;
                showSkeleton();
            }, skeletonDelay);
            return;
        }
        pending = false;
        const wasVisible = document.body.hasAttribute("data-page-loading");
        if (wasVisible) document.body.removeAttribute("data-page-loading");
        document.querySelector(".ccs-page-skeleton")?.replaceChildren();
        realMain()?.setAttribute("aria-busy", "false");
        if (wasVisible || !bootPending)
            window.dispatchEvent(new Event("ccs:content-visible"));
    }
    function showSkeleton() {
        if (!realMain() || !document.querySelector(".ccs-page-skeleton"))
            return;
        if (!document.body.hasAttribute("data-page-loading")) {
            for (const el of observed) {
                animations.get(el)?.cancel();
                el.dataset.scrollState = "pending";
            }
        }
        captureSkeleton();
        if (!document.querySelector(".ccs-page-skeleton")?.childElementCount)
            return;
        document.body.setAttribute("data-page-loading", "");
        realMain()?.setAttribute("aria-busy", "true");
    }
    function ready() {
        for (const el of observed) {
            if (!el.isConnected) {
                observer.unobserve(el);
                observed.delete(el);
            }
        }
        if (settling) return;
        if (!bootPending && !pending) {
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
            if (document.body.hasAttribute("data-page-loading"))
                captureSkeleton();
            assetAbort = new AbortController();
            const signal = assetAbort.signal;
            // After navigation the new page is already usable: let its images
            // load in place instead of covering the page a second time.
            const images = bootPending
                ? [...main.querySelectorAll("img")].filter((img) => {
                      const box = img.getBoundingClientRect();
                      return (
                          img.loading !== "lazy" &&
                          !img.complete &&
                          box.bottom > 0 &&
                          box.top < innerHeight
                      );
                  })
                : [];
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
            if (bootPending && document.fonts) waits.push(document.fonts.ready);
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
        if (event.persisted) {
            generation += 1;
            assetAbort?.abort();
            bootPending = false;
            settling = false;
            loading(false);
            scan(document);
            revealReadyContent();
        }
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
            if (
                !event.defaultPrevented &&
                new URL(form.action).pathname !== location.pathname
            )
                loading(true);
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
            url.pathname === location.pathname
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
        loading(true);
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
