import "@fontsource-variable/inter";
import "../css/app.css";
import { createInertiaApp, router } from "@inertiajs/react";
import { createRoot } from "react-dom/client";
import { useEffect } from "react";

const pageVisits = new Set<object>();
router.on("start", (event) => {
    const visit = event.detail.visit;
    if (
        visit.method !== "get" ||
        visit.async ||
        visit.prefetch ||
        visit.only.length ||
        visit.except.length ||
        (["/login", "/register"].includes(window.location.pathname) &&
            ["/login", "/register"].includes(visit.url.pathname)) ||
        visit.url.pathname === window.location.pathname
    )
        return;
    pageVisits.add(visit);
    window.dispatchEvent(new Event("ccs:page-loading"));
});
router.on("finish", (event) => {
    // An unrelated prefetch or refresh must not clear a pending navigation.
    if (pageVisits.delete(event.detail.visit) && pageVisits.size === 0)
        window.dispatchEvent(new Event("ccs:page-ready"));
});

function PageReady() {
    useEffect(() => {
        window.dispatchEvent(new Event("ccs:page-ready"));
    }, []);
    return null;
}
const pages = import.meta.glob<{ default: React.ComponentType }>(
    "./pages/**/*.tsx",
);
createInertiaApp({
    title: (title) => title,
    resolve: async (name) => {
        const load = pages[`./pages/${name}.tsx`];
        if (!load) throw new Error(`Unknown page: ${name}`);
        return load();
    },
    setup: ({ el, App, props }) =>
        createRoot(el).render(
            <>
                <App {...props} />
                <PageReady />
            </>,
        ),
    progress: { color: "#E9B72F", delay: 150 },
});
